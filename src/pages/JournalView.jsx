import { useState } from 'react';
import { formatDate, displayDate, parseDate, MONTHS, getMonthsForCalendar, todayStr } from '../utils/dateUtils';
import { SYMPTOM_TAGS } from '../utils/constants';
import FeedItem from '../components/FeedItem';

const DOW_LABELS = ['M','T','W','T','F','S','S'];

function getWeeksForMonth(year, month) {
  const lastDay = new Date(year, month + 1, 0).getDate();
  const weeks = [];
  let week = new Array(7).fill(null);

  for (let d = 1; d <= lastDay; d++) {
    const date = new Date(year, month, d);
    const dow  = (date.getDay() + 6) % 7; // Monday = 0
    week[dow]  = formatDate(date);
    if (dow === 6 || d === lastDay) {
      weeks.push([...week]);
      week = new Array(7).fill(null);
    }
  }
  return weeks;
}

export default function JournalView({ entries }) {
  const [selectedDate, setSelectedDate] = useState(null);
  const months  = getMonthsForCalendar();
  const today   = todayStr();
  const selEntry = selectedDate ? entries[selectedDate] : null;

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <div style={{ fontSize: 12, color: '#9a7d5a', marginBottom: 16 }}>
        4-month overview — tap any day to view its entries
        <span style={{ marginLeft: 16, display: 'inline-flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontSize: 8, color: '#5a9e8e' }}>●</span> logged
          <span style={{ fontSize: 8, color: '#d45c5c' }}>●</span> symptoms
        </span>
      </div>

      {/* Calendar grid — one card per month */}
      {months.map(({ year, month }) => {
        const weeks = getWeeksForMonth(year, month);
        return (
          <div key={`${year}-${month}`} style={{
            background: '#fff', border: '1.5px solid #e8dcc8',
            borderRadius: 10, padding: '14px 16px', marginBottom: 14,
          }}>
            <div style={{
              fontSize: 12, letterSpacing: 2, textTransform: 'uppercase',
              color: '#9a7d5a', marginBottom: 10, fontWeight: 'bold',
            }}>
              {MONTHS[month]} {year}
            </div>

            {/* Day-of-week header */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2, marginBottom: 4 }}>
              {DOW_LABELS.map((d, i) => (
                <div key={i} style={{
                  fontSize: 10, textAlign: 'center', color: '#b8a48a',
                  letterSpacing: 1, textTransform: 'uppercase',
                }}>{d}</div>
              ))}
            </div>

            {/* Weeks */}
            {weeks.map((week, wi) => (
              <div key={wi} style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2 }}>
                {week.map((dateStr, di) => {
                  if (!dateStr) return <div key={di} />;

                  const e           = entries[dateStr];
                  const hasLogs     = (e?.logs?.length || 0) > 0;
                  const hasSymptoms = e?.symptoms?.some(s => s !== 'None today') || e?.logs?.some(l => l.symptom);
                  const isToday     = dateStr === today;
                  const isFuture    = dateStr > today;
                  const isSelected  = dateStr === selectedDate;
                  const day         = parseDate(dateStr).getDate();

                  return (
                    <button
                      key={di}
                      onClick={() => !isFuture && setSelectedDate(isSelected ? null : dateStr)}
                      disabled={isFuture}
                      style={{
                        border: isSelected
                          ? '2px solid #c8a96e'
                          : isToday
                          ? '2px solid #9a7d5a'
                          : '1.5px solid transparent',
                        borderRadius: 6, padding: '4px 2px',
                        background: isSelected
                          ? '#fdf8ee'
                          : hasSymptoms ? '#fff0f0'
                          : hasLogs    ? '#f0fbf8'
                          : '#faf8f5',
                        cursor: isFuture ? 'default' : 'pointer',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                        opacity: isFuture ? 0.28 : 1,
                        transition: 'all 0.15s',
                      }}
                    >
                      <span style={{
                        fontSize: 12,
                        color: isSelected ? '#c8a96e' : isToday ? '#2d2418' : '#9a7d5a',
                        fontWeight: isToday ? 'bold' : 'normal',
                      }}>
                        {day}
                      </span>
                      {hasSymptoms && <span style={{ fontSize: 6, color: '#d45c5c' }}>●</span>}
                      {hasLogs && !hasSymptoms && <span style={{ fontSize: 6, color: '#5a9e8e' }}>●</span>}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        );
      })}

      {/* Selected day detail */}
      {selectedDate && (
        <div style={{
          background: '#fff', border: '1.5px solid #c8a96e',
          borderRadius: 10, padding: '16px 20px',
          animation: 'fadeIn 0.25s ease',
        }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', marginBottom: 14,
          }}>
            <div style={{ fontSize: 15, fontWeight: 'bold' }}>
              {displayDate(selectedDate)}
            </div>
            <button
              onClick={() => setSelectedDate(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9a7d5a', fontSize: 20 }}
            >×</button>
          </div>

          {(!selEntry || (!selEntry.logs?.length && !selEntry.symptoms?.length)) ? (
            <div style={{ textAlign: 'center', padding: '20px 0', color: '#c8b89a', fontSize: 14 }}>
              No entries for this day
            </div>
          ) : (
            <>
              {selEntry?.logs?.map(item => (
                <FeedItem key={item.id} item={item} />
              ))}
              {selEntry?.symptoms?.length > 0 && (
                <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid #f5ede0' }}>
                  <div style={{
                    fontSize: 10, letterSpacing: 2, textTransform: 'uppercase',
                    color: '#d45c5c', marginBottom: 8, fontWeight: 'bold',
                  }}>
                    ⚠️ Symptoms logged
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {selEntry.symptoms.map(s => (
                      <span key={s} style={{
                        padding: '4px 10px', fontSize: 12, borderRadius: 20,
                        background: s === 'None today' ? '#e8f7f4' : '#fde8e8',
                        color:      s === 'None today' ? '#2d6e60' : '#c03030',
                        border:     `1px solid ${s === 'None today' ? '#a8d4cc' : '#f0b8b8'}`,
                      }}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
