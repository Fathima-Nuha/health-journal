import { useState, useMemo } from 'react';
import { TYPE_META } from '../utils/constants';
import { formatDate, parseDate, displayDate, todayStr } from '../utils/dateUtils';

// ── date helpers ────────────────────────────────────────────────────────────

function startOfWeek(dateStr) {
  const d = parseDate(dateStr);
  const day = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - day);
  return formatDate(d);
}

function startOfMonth(dateStr) {
  const d = parseDate(dateStr);
  return formatDate(new Date(d.getFullYear(), d.getMonth(), 1));
}

function endOfMonth(dateStr) {
  const d = parseDate(dateStr);
  return formatDate(new Date(d.getFullYear(), d.getMonth() + 1, 0));
}

function addDays(dateStr, n) {
  const d = parseDate(dateStr);
  d.setDate(d.getDate() + n);
  return formatDate(d);
}

// ── sub-components ───────────────────────────────────────────────────────────

function PresetBtn({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '5px 14px', fontSize: 12,
        background: active ? '#2d2418' : '#fff',
        color:      active ? '#c8a96e' : '#9a7d5a',
        border:     `1.5px solid ${active ? '#c8a96e' : '#e8dcc8'}`,
        borderRadius: 6, cursor: 'pointer',
        fontFamily: 'inherit', letterSpacing: 1,
        transition: 'all 0.15s',
      }}
    >
      {label}
    </button>
  );
}

function EntryCell({ logs, category }) {
  const filtered = (logs || [])
    .filter(l => l.category === category)
    .sort((a, b) => a.time.localeCompare(b.time));

  if (!filtered.length) {
    return <span style={{ color: '#d0c4b0', fontSize: 12 }}>—</span>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {filtered.map(log => (
        <div key={log.id}>
          <div style={{ display: 'flex', gap: 6, alignItems: 'baseline' }}>
            <span style={{
              fontSize: 10, color: '#b8a48a', flexShrink: 0,
              fontVariantNumeric: 'tabular-nums',
            }}>
              {log.time}
            </span>
            <span style={{ fontSize: 13, color: '#2d2418', lineHeight: 1.45 }}>
              {log.text}
            </span>
          </div>
          {log.symptom?.text && (
            <div style={{
              marginTop: 3, marginLeft: 36,
              fontSize: 12, color: '#8b4040', lineHeight: 1.4,
              paddingLeft: 7, borderLeft: '2px solid #d45c5c',
            }}>
              ⚠ {log.symptom.text}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function SymptomsCell({ logs, symptoms }) {
  const tags = (symptoms || []).filter(s => s !== 'None today');

  // inline symptom notes from logs (de-duplicated by text)
  const notes = [];
  const seen = new Set();
  (logs || []).forEach(l => {
    if (l.symptom?.text && !seen.has(l.symptom.text)) {
      seen.add(l.symptom.text);
      notes.push({ text: l.symptom.text, time: l.time });
    }
  });
  notes.sort((a, b) => a.time.localeCompare(b.time));

  if (!tags.length && !notes.length) {
    return <span style={{ color: '#d0c4b0', fontSize: 12 }}>—</span>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {tags.map(t => (
            <span key={t} style={{
              fontSize: 11, padding: '2px 8px',
              background: '#fdf0f0', color: '#8b4040',
              border: '1px solid #e8b8b8', borderRadius: 12,
            }}>
              {t}
            </span>
          ))}
        </div>
      )}
      {notes.map(n => (
        <div key={n.text} style={{
          fontSize: 12, color: '#8b4040', lineHeight: 1.4,
          paddingLeft: 7, borderLeft: '2px solid #d45c5c',
        }}>
          <span style={{ fontSize: 10, color: '#b8a48a', marginRight: 4 }}>{n.time}</span>
          ⚠ {n.text}
        </div>
      ))}
    </div>
  );
}

// ── main component ───────────────────────────────────────────────────────────

const PRESETS = ['Today', 'This Week', 'This Month', 'All'];

export default function DailyTable({ entries }) {
  const today = todayStr();

  const [preset,    setPreset]    = useState('This Week');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo,   setCustomTo]   = useState('');

  // Compute [from, to] based on current preset or custom inputs
  const [from, to] = useMemo(() => {
    if (preset === 'Today')      return [today, today];
    if (preset === 'This Week')  return [startOfWeek(today), addDays(startOfWeek(today), 6)];
    if (preset === 'This Month') return [startOfMonth(today), endOfMonth(today)];
    if (preset === 'All') {
      const dates = Object.keys(entries).sort();
      return dates.length ? [dates[0], dates[dates.length - 1]] : [today, today];
    }
    // Custom
    return [customFrom || today, customTo || today];
  }, [preset, customFrom, customTo, today, entries]);

  function handlePreset(p) {
    setPreset(p);
    setCustomFrom('');
    setCustomTo('');
  }

  function handleCustomFrom(v) {
    setCustomFrom(v);
    setPreset('Custom');
  }

  function handleCustomTo(v) {
    setCustomTo(v);
    setPreset('Custom');
  }

  // Filter + sort entries
  const rows = useMemo(() => {
    return Object.values(entries)
      .filter(e => e.date >= from && e.date <= to)
      .sort((a, b) => b.date.localeCompare(a.date)); // newest first
  }, [entries, from, to]);

  const inputStyle = {
    padding: '4px 8px', fontSize: 12,
    border: '1.5px solid #e8dcc8', borderRadius: 6,
    fontFamily: 'inherit', color: '#2d2418',
    background: preset === 'Custom' ? '#fff' : '#faf8f5',
    cursor: 'pointer',
  };

  const thStyle = {
    padding: '10px 14px', fontSize: 10,
    letterSpacing: 2, textTransform: 'uppercase',
    color: '#9a7d5a', background: '#f5ede0',
    textAlign: 'left', fontWeight: 'bold',
    borderBottom: '2px solid #e8dcc8',
    whiteSpace: 'nowrap',
    position: 'sticky', top: 0, zIndex: 1,
  };

  const tdStyle = {
    padding: '12px 14px', verticalAlign: 'top',
    borderBottom: '1px solid #f0e6d6', fontSize: 13,
  };

  return (
    <div style={{ marginTop: 28 }}>

      {/* Section header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14,
      }}>
        <div style={{
          flex: 1, height: 1, background: '#e8dcc8',
        }} />
        <div style={{
          fontSize: 10, letterSpacing: 3, textTransform: 'uppercase',
          color: '#9a7d5a', whiteSpace: 'nowrap',
        }}>
          📋 All Entries
        </div>
        <div style={{ flex: 1, height: 1, background: '#e8dcc8' }} />
      </div>

      {/* Filter bar */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center',
        gap: 8, marginBottom: 14,
      }}>
        {PRESETS.map(p => (
          <PresetBtn
            key={p}
            label={p}
            active={preset === p}
            onClick={() => handlePreset(p)}
          />
        ))}

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 11, color: '#9a7d5a' }}>From</span>
          <input
            type="date"
            value={customFrom || (preset !== 'Custom' ? from : '')}
            max={today}
            onChange={e => handleCustomFrom(e.target.value)}
            style={inputStyle}
          />
          <span style={{ fontSize: 11, color: '#9a7d5a' }}>To</span>
          <input
            type="date"
            value={customTo || (preset !== 'Custom' ? to : '')}
            max={today}
            onChange={e => handleCustomTo(e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>

      {/* Table */}
      <div style={{
        background: '#fff', border: '1.5px solid #e8dcc8',
        borderRadius: 10, overflow: 'hidden',
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%', borderCollapse: 'collapse',
            minWidth: 640,
          }}>
            <thead>
              <tr>
                <th style={{ ...thStyle, minWidth: 100 }}>Date</th>
                <th style={{ ...thStyle, minWidth: 160 }}>
                  {TYPE_META.food.icon} Food
                </th>
                <th style={{ ...thStyle, minWidth: 160 }}>
                  {TYPE_META.activity.icon} Activity
                </th>
                <th style={{ ...thStyle, minWidth: 160 }}>
                  {TYPE_META.thought.icon} Thought
                </th>
                <th style={{ ...thStyle, minWidth: 180 }}>
                  ⚠️ Symptoms
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{
                    padding: '36px 0', textAlign: 'center',
                    color: '#b8a48a', fontSize: 14,
                  }}>
                    No entries for this period
                  </td>
                </tr>
              ) : rows.map((entry, i) => {
                const hasSymptoms =
                  entry.symptoms?.some(s => s !== 'None today') ||
                  entry.logs?.some(l => l.symptom?.text);
                const isToday = entry.date === today;

                return (
                  <tr
                    key={entry.date}
                    style={{
                      background: isToday
                        ? '#fffdf5'
                        : hasSymptoms
                        ? '#fff9f9'
                        : i % 2 === 0 ? '#fff' : '#fdfaf6',
                      borderLeft: hasSymptoms
                        ? '3px solid #d45c5c'
                        : isToday
                        ? '3px solid #c8a96e'
                        : '3px solid transparent',
                    }}
                  >
                    <td style={{ ...tdStyle, minWidth: 100 }}>
                      <div style={{ fontWeight: 'bold', fontSize: 13, color: '#2d2418' }}>
                        {displayDate(entry.date).split(' ').slice(0, 2).join(' ')}
                      </div>
                      <div style={{ fontSize: 10, color: '#b8a48a', marginTop: 2 }}>
                        {displayDate(entry.date).split(' ')[2]}
                        {isToday && (
                          <span style={{
                            marginLeft: 6, fontSize: 9,
                            background: '#c8a96e', color: '#fff',
                            borderRadius: 4, padding: '1px 5px',
                            letterSpacing: 1,
                          }}>
                            TODAY
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 10, color: '#b8a48a', marginTop: 3 }}>
                        {(entry.logs?.length || 0)} log{(entry.logs?.length || 0) !== 1 ? 's' : ''}
                      </div>
                    </td>

                    <td style={tdStyle}>
                      <EntryCell logs={entry.logs} category="food" />
                    </td>
                    <td style={tdStyle}>
                      <EntryCell logs={entry.logs} category="activity" />
                    </td>
                    <td style={tdStyle}>
                      <EntryCell logs={entry.logs} category="thought" />
                    </td>
                    <td style={tdStyle}>
                      <SymptomsCell logs={entry.logs} symptoms={entry.symptoms} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {rows.length > 0 && (
          <div style={{
            padding: '8px 16px', borderTop: '1px solid #f0e6d6',
            fontSize: 11, color: '#b8a48a', textAlign: 'right',
          }}>
            {rows.length} day{rows.length !== 1 ? 's' : ''} shown
          </div>
        )}
      </div>
    </div>
  );
}
