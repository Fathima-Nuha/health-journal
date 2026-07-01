import { useState } from 'react';
import { useJournal } from './hooks/useJournal';
import Today       from './pages/Today';
import JournalView from './pages/JournalView';
import ReportPage  from './pages/ReportPage';
import AIPage      from './pages/AIPage';
import Settings    from './pages/Settings';

const NAV = [
  { id: 'today',    label: '⚡ Today'   },
  { id: 'journal',  label: '📅 Journal' },
  { id: 'report',   label: '📊 Report'  },
  { id: 'ai',       label: '🤖 AI'      },
  { id: 'settings', label: '⚙ Settings' },
];

const PAGE_TITLES = {
  today:    'Today',
  journal:  '4-Month Journal',
  report:   'Doctor Report',
  ai:       'AI Analysis',
  settings: 'Settings',
};

function App() {
  const [view, setView] = useState('today');
  const { entries, loaded, addLog, deleteLog, toggleSymptom } = useJournal();

  const allEntries  = Object.values(entries);
  const daysLogged  = allEntries.length;
  const symptomDays = allEntries.filter(e =>
    e.symptoms?.some(s => s !== 'None today') || e.logs?.some(l => l.symptom)
  ).length;

  if (!loaded) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: '#faf8f5', fontFamily: 'Georgia, serif', color: '#9a7d5a',
      }}>
        Loading…
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#faf8f5', fontFamily: "'Georgia', serif", color: '#2d2418' }}>

      {/* Top navigation */}
      <div style={{
        background: '#2d2418', color: '#faf8f5',
        padding: '16px 24px 0',
        position: 'sticky', top: 0, zIndex: 100,
        borderBottom: '3px solid #c8a96e',
      }}>
        <div style={{ maxWidth: 920, margin: '0 auto' }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12,
          }}>
            <div>
              <div style={{ fontSize: 10, letterSpacing: 4, color: '#c8a96e', textTransform: 'uppercase', marginBottom: 2 }}>
                Health Self-Diagnosis Journal
              </div>
              <div style={{ fontSize: 18, letterSpacing: 1 }}>{PAGE_TITLES[view]}</div>
            </div>
            <div style={{ fontSize: 11, color: '#9a7d5a' }}>
              {daysLogged} days · {symptomDays} symptom days
            </div>
          </div>

          <div style={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            {NAV.map(n => (
              <button key={n.id} onClick={() => setView(n.id)} style={{
                padding: '8px 16px',
                background: view === n.id ? '#c8a96e' : 'transparent',
                color:      view === n.id ? '#2d2418' : '#c8a96e',
                border: 'none', borderRadius: '6px 6px 0 0',
                cursor: 'pointer', fontSize: 13, fontFamily: 'inherit',
                fontWeight: view === n.id ? 'bold' : 'normal',
                transition: 'all 0.2s',
              }}>
                {n.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Page content */}
      <div style={{ maxWidth: 920, margin: '0 auto', padding: '24px 16px 100px' }}>
        {view === 'today'    && <Today       entries={entries} addLog={addLog} deleteLog={deleteLog} toggleSymptom={toggleSymptom} />}
        {view === 'journal'  && <JournalView entries={entries} />}
        {view === 'report'   && <ReportPage  entries={entries} />}
        {view === 'ai'       && <AIPage      entries={entries} />}
        {view === 'settings' && <Settings />}
      </div>
    </div>
  );
}

export default App;
