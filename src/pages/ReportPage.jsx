import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { displayDate } from '../utils/dateUtils';
import { TYPE_META } from '../utils/constants';
import PrintReport from '../components/PrintReport';

function StatCard({ icon, label, value, color }) {
  return (
    <div style={{
      background: '#fff', border: '1.5px solid #e8dcc8',
      borderTop: `4px solid ${color}`, borderRadius: 8,
      padding: 16, textAlign: 'center',
    }}>
      <div style={{ fontSize: 22 }}>{icon}</div>
      <div style={{ fontSize: 26, fontWeight: 'bold', color, margin: '4px 0' }}>{value}</div>
      <div style={{ fontSize: 10, color: '#9a7d5a', letterSpacing: 1, textTransform: 'uppercase' }}>{label}</div>
    </div>
  );
}

export default function ReportPage({ entries }) {
  const printRef = useRef(null);
  const handlePrint = useReactToPrint({ contentRef: printRef });

  const allEntries = Object.values(entries).sort((a, b) => b.date.localeCompare(a.date));
  const daysLogged  = allEntries.length;
  const symptomDays = allEntries.filter(e =>
    e.symptoms?.some(s => s !== 'None today') || e.logs?.some(l => l.symptom)
  ).length;

  // Count symptom frequency
  const sympCount = {};
  allEntries.forEach(e => {
    (e.symptoms || []).forEach(s => {
      if (s !== 'None today') sympCount[s] = (sympCount[s] || 0) + 1;
    });
    (e.logs || []).forEach(l => {
      if (l.symptom?.text) {
        const key = l.symptom.text.substring(0, 30);
        sympCount[key] = (sympCount[key] || 0) + 1;
      }
    });
  });
  const topSymptoms = Object.entries(sympCount).sort((a, b) => b[1] - a[1]).slice(0, 8);

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: 12, marginBottom: 20 }}>
        <StatCard icon="📅" label="Days Logged"    value={daysLogged}                 color="#c8a96e" />
        <StatCard icon="⚠️" label="Symptom Days"   value={symptomDays}                color="#d45c5c" />
        <StatCard icon="✅" label="Symptom-Free"   value={daysLogged - symptomDays}   color="#5a9e8e" />
        <StatCard icon="🔍" label="Symptom Types"  value={topSymptoms.length}         color="#7a6eb8" />
      </div>

      {/* Symptom frequency */}
      {topSymptoms.length > 0 && (
        <div style={{
          background: '#fff', border: '1.5px solid #e8dcc8',
          borderRadius: 8, padding: 18, marginBottom: 16,
        }}>
          <div style={{
            fontSize: 11, letterSpacing: 2, textTransform: 'uppercase',
            color: '#d45c5c', marginBottom: 14,
          }}>
            🔍 Most Frequent Symptoms
          </div>
          {topSymptoms.map(([sym, count]) => (
            <div key={sym} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
              <div style={{ fontSize: 13, minWidth: 140 }}>{sym}</div>
              <div style={{ flex: 1, height: 8, background: '#f0e8d8', borderRadius: 5, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${Math.min(100, (count / Math.max(daysLogged, 1)) * 100 * 4)}%`,
                  background: '#d45c5c', borderRadius: 5,
                  transition: 'width 0.6s ease',
                }} />
              </div>
              <div style={{ fontSize: 13, color: '#d45c5c', minWidth: 30, textAlign: 'right' }}>{count}×</div>
            </div>
          ))}
        </div>
      )}

      {/* Print button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button
          onClick={handlePrint}
          style={{
            padding: '10px 28px', background: '#2d2418',
            color: '#faf8f5', border: '2px solid #c8a96e',
            borderRadius: 6, fontSize: 13, letterSpacing: 2,
            textTransform: 'uppercase', cursor: 'pointer',
            fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 8,
          }}
        >
          🖨️ Print / Save PDF
        </button>
      </div>

      {/* Entry table */}
      <div style={{ background: '#fff', border: '1.5px solid #e8dcc8', borderRadius: 8, overflow: 'hidden' }}>
        <div style={{
          padding: '12px 16px', borderBottom: '1px solid #e8dcc8',
          fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: '#9a7d5a',
        }}>
          All Entries ({daysLogged})
        </div>

        {allEntries.length === 0 ? (
          <div style={{ padding: 36, textAlign: 'center', color: '#9a7d5a' }}>
            No entries yet. Start logging on the Today tab!
          </div>
        ) : allEntries.map(e => {
          const hasSymptoms = e.symptoms?.some(s => s !== 'None today') || e.logs?.some(l => l.symptom);
          return (
            <div key={e.date} style={{
              borderBottom: '1px solid #f5ede0', padding: '13px 16px',
              background: hasSymptoms ? '#fff9f9' : '#fff',
              borderLeft: hasSymptoms ? '3px solid #d45c5c' : '3px solid transparent',
            }}>
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                flexWrap: 'wrap', gap: 7, marginBottom: 8,
              }}>
                <div style={{ fontWeight: 'bold', fontSize: 14 }}>{displayDate(e.date)}</div>
                {hasSymptoms && (
                  <span style={{ fontSize: 11, color: '#d45c5c', fontWeight: 'bold' }}>⚠ symptoms</span>
                )}
              </div>

              {(e.logs || []).map(log => {
                const meta = TYPE_META[log.category];
                return (
                  <div key={log.id} style={{ display: 'flex', gap: 8, marginBottom: 5, alignItems: 'flex-start' }}>
                    <span style={{
                      fontSize: 10, color: meta?.color, minWidth: 80,
                      letterSpacing: 1, textTransform: 'uppercase', paddingTop: 2, flexShrink: 0,
                    }}>
                      {meta?.icon} {log.time}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, color: '#2d2418' }}>{log.text}</div>
                      {log.symptom && (log.symptom.text || log.symptom.photoId) && (
                        <div style={{
                          fontSize: 12, color: '#8b4040', marginTop: 2,
                          paddingLeft: 8, borderLeft: '2px solid #d45c5c',
                        }}>
                          {log.symptom.text && <span>⚠ {log.symptom.text}</span>}
                          {log.symptom.photoId && (
                            <span style={{ marginLeft: 6, color: '#c8a96e' }}>📷</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {e.symptoms?.length > 0 && (
                <div style={{ fontSize: 12, color: '#8b4040', marginTop: 6 }}>
                  <strong>End-of-day: </strong>{e.symptoms.join(', ')}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Hidden print layout */}
      <div style={{ display: 'none' }}>
        <PrintReport ref={printRef} entries={entries} />
      </div>
    </div>
  );
}
