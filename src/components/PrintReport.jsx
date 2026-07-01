import React from 'react';
import { displayDate } from '../utils/dateUtils';
import { TYPE_META } from '../utils/constants';

const PrintReport = React.forwardRef(function PrintReport({ entries }, ref) {
  const sorted = Object.values(entries)
    .sort((a, b) => a.date.localeCompare(b.date));

  const symptomDays = sorted.filter(e =>
    e.symptoms?.some(s => s !== 'None today') || e.logs?.some(l => l.symptom)
  ).length;

  return (
    <div ref={ref} style={{ fontFamily: 'Georgia, serif', padding: 32, color: '#1a1a1a', maxWidth: 900 }}>
      <style>{`
        @media print {
          body { margin: 0; }
          @page { margin: 1.5cm; }
        }
      `}</style>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 28, borderBottom: '2px solid #c8a96e', paddingBottom: 18 }}>
        <div style={{ fontSize: 10, letterSpacing: 4, textTransform: 'uppercase', color: '#9a7d5a', marginBottom: 4 }}>
          Health Self-Diagnosis Journal
        </div>
        <h1 style={{ fontSize: 22, margin: '0 0 6px', fontWeight: 'normal' }}>Patient Health Report</h1>
        <div style={{ fontSize: 12, color: '#666' }}>
          {sorted.length} days logged · {symptomDays} days with symptoms · Printed {new Date().toLocaleDateString()}
        </div>
      </div>

      {/* Entries */}
      {sorted.map((entry) => {
        const hasSymptoms =
          entry.symptoms?.some(s => s !== 'None today') ||
          entry.logs?.some(l => l.symptom);

        return (
          <div key={entry.date} style={{
            marginBottom: 18, paddingBottom: 14,
            borderBottom: '1px solid #e8dcc8',
            pageBreakInside: 'avoid',
            background: hasSymptoms ? '#fff8f8' : '#fff',
            borderLeft: hasSymptoms ? '3px solid #d45c5c' : '3px solid transparent',
            paddingLeft: 12,
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', marginBottom: 8,
            }}>
              <strong style={{ fontSize: 14 }}>{displayDate(entry.date)}</strong>
              {hasSymptoms && (
                <span style={{
                  fontSize: 10, color: '#d45c5c',
                  letterSpacing: 2, textTransform: 'uppercase', fontWeight: 'bold',
                }}>
                  ⚠ Symptoms logged
                </span>
              )}
            </div>

            {entry.logs?.map(log => {
              const meta = TYPE_META[log.category];
              return (
                <div key={log.id} style={{ marginBottom: 7, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <span style={{
                    fontSize: 10, color: meta?.color, minWidth: 80,
                    paddingTop: 2, flexShrink: 0,
                  }}>
                    {meta?.icon} {log.time} {meta?.label}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, lineHeight: 1.5 }}>{log.text}</div>
                    {log.symptom && (log.symptom.text || log.symptom.photoId) && (
                      <div style={{
                        fontSize: 12, color: '#8b4040', marginTop: 3,
                        paddingLeft: 8, borderLeft: '2px solid #d45c5c',
                      }}>
                        {log.symptom.text && <span>⚠ {log.symptom.text}</span>}
                        {log.symptom.photoId && (
                          <span style={{ marginLeft: 6, color: '#999' }}>[photo attached]</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {entry.symptoms?.length > 0 && (
              <div style={{ marginTop: 8, fontSize: 12, color: '#8b4040' }}>
                <strong>End-of-day symptoms:</strong> {entry.symptoms.join(', ')}
              </div>
            )}
          </div>
        );
      })}

      {/* Disclaimer */}
      <div style={{
        marginTop: 28, padding: '12px 16px',
        border: '1px solid #e8dcc8', borderRadius: 4,
        fontSize: 11, color: '#888', lineHeight: 1.6,
      }}>
        <strong>Medical Disclaimer:</strong> This report is a personal health journal for discussion with a healthcare provider.
        It is not a medical diagnosis. All patterns noted here require professional clinical evaluation and testing.
      </div>
    </div>
  );
});

export default PrintReport;
