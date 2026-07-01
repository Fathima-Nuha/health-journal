import { forwardRef } from 'react';
import { displayDate } from '../utils/dateUtils';

const DailyReportCard = forwardRef(function DailyReportCard({ entry }, ref) {
  const foodLogs = (entry?.logs || [])
    .filter(l => l.category === 'food')
    .sort((a, b) => a.time.localeCompare(b.time));

  const date = entry?.date;

  return (
    <div
      ref={ref}
      style={{
        width: 480,
        background: '#faf8f5',
        fontFamily: 'Georgia, serif',
        padding: '28px 32px 24px',
        boxSizing: 'border-box',
        border: '2px solid #e8dcc8',
        borderRadius: 12,
      }}
    >
      {/* Header */}
      <div style={{
        borderBottom: '2px solid #c8a96e',
        paddingBottom: 14,
        marginBottom: 20,
      }}>
        <div style={{
          fontSize: 10, letterSpacing: 4, textTransform: 'uppercase',
          color: '#9a7d5a', marginBottom: 4,
        }}>
          Health Self-Diagnosis Journal
        </div>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
        }}>
          <div style={{ fontSize: 20, color: '#2d2418', letterSpacing: 0.5 }}>
            🍽️ Food Log
          </div>
          <div style={{ fontSize: 13, color: '#9a7d5a' }}>
            {date ? displayDate(date) : ''}
          </div>
        </div>
      </div>

      {/* Food entries */}
      {foodLogs.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '28px 0',
          color: '#c8b89a', fontSize: 14,
        }}>
          No food entries logged today
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {foodLogs.map((log, i) => (
            <div
              key={log.id}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 16,
                padding: '11px 0',
                borderBottom: i < foodLogs.length - 1 ? '1px solid #f0e6d6' : 'none',
              }}
            >
              {/* Time */}
              <div style={{
                fontSize: 12, color: '#c8a96e', fontWeight: 'bold',
                minWidth: 44, paddingTop: 1,
                fontVariantNumeric: 'tabular-nums',
                letterSpacing: 0.5,
              }}>
                {log.time}
              </div>

              {/* Dot */}
              <div style={{
                width: 7, height: 7, borderRadius: '50%',
                background: '#e8895a', flexShrink: 0, marginTop: 5,
              }} />

              {/* Text */}
              <div style={{
                flex: 1, fontSize: 14, color: '#2d2418', lineHeight: 1.5,
              }}>
                {log.text}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div style={{
        marginTop: 20, paddingTop: 12,
        borderTop: '1px solid #e8dcc8',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div style={{ fontSize: 10, color: '#c8b89a', letterSpacing: 1 }}>
          {foodLogs.length} item{foodLogs.length !== 1 ? 's' : ''} logged
        </div>
        <div style={{ fontSize: 10, color: '#c8b89a', letterSpacing: 1 }}>
          Generated {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
});

export default DailyReportCard;
