import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { todayStr, displayDate } from '../utils/dateUtils';
import { SYMPTOM_TAGS } from '../utils/constants';
import FeedItem from '../components/FeedItem';
import QuickAdd from '../components/QuickAdd';
import DailyTable from '../components/DailyTable';
import DailyReportCard from '../components/DailyReportCard';

export default function Today({ entries, addLog, deleteLog, toggleSymptom }) {
  const today = todayStr();
  const entry   = entries[today] || { date: today, logs: [], symptoms: [] };
  const logs     = entry.logs     || [];
  const symptoms = entry.symptoms || [];

  const cardRef = useRef(null);

  const [exporting, setExporting] = useState(false);
  const [waStatus,  setWaStatus]  = useState('idle'); // idle | sharing | sent | error
  const [waError,   setWaError]   = useState('');

  async function captureImage() {
    return toPng(cardRef.current, { pixelRatio: 2 });
  }

  async function handleExport() {
    if (!cardRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await captureImage();
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `food-log-${today}.png`;
      a.click();
    } finally {
      setExporting(false);
    }
  }

  async function handleWhatsApp() {
    if (!cardRef.current) return;
    setWaStatus('sharing');
    setWaError('');
    try {
      const dataUrl = await captureImage();

      // Convert data URL → Blob → File for the Web Share API
      const fetchRes = await fetch(dataUrl);
      const blob     = await fetchRes.blob();
      const file     = new File([blob], `food-log-${today}.png`, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        // Mobile: opens native share sheet (WhatsApp, etc.)
        await navigator.share({
          files: [file],
          title: `Food Log — ${displayDate(today)}`,
          text:  `🍽️ Food Log — ${displayDate(today)}`,
        });
        setWaStatus('sent');
        setTimeout(() => setWaStatus('idle'), 3000);
      } else {
        // Desktop fallback: download the image so user can share manually
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `food-log-${today}.png`;
        a.click();
        setWaStatus('idle');
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        // User dismissed the share sheet — not an error
        setWaStatus('idle');
      } else {
        setWaStatus('error');
        setWaError(err.message);
      }
    }
  }

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>

      {/* Offscreen report card — rendered for image capture only */}
      <div style={{ position: 'fixed', left: -9999, top: 0, pointerEvents: 'none' }}>
        <DailyReportCard ref={cardRef} entry={entry} />
      </div>

      {/* Date header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 8,
      }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 'normal' }}>{displayDate(today)}</div>
          <div style={{ fontSize: 12, color: '#9a7d5a', marginTop: 2 }}>
            {logs.length} log{logs.length !== 1 ? 's' : ''} today ·{' '}
            <span style={{ color: '#c8a96e' }}>tap + anytime to add</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {logs.length > 0 && (
            <div style={{
              fontSize: 11, color: '#9a7d5a', background: '#fff',
              border: '1px solid #e8dcc8', borderRadius: 20, padding: '4px 12px',
            }}>
              Last: {logs[logs.length - 1].time}
            </div>
          )}
          <button
            onClick={handleExport}
            disabled={exporting}
            title="Save today's food log as an image"
            style={{
              padding: '5px 14px', fontSize: 12,
              background: '#2d2418', color: '#c8a96e',
              border: '1.5px solid #c8a96e', borderRadius: 20,
              cursor: exporting ? 'wait' : 'pointer',
              fontFamily: 'inherit', letterSpacing: 1,
              opacity: exporting ? 0.6 : 1, transition: 'opacity 0.15s',
            }}
          >
            {exporting ? 'Saving…' : '📤 Save'}
          </button>
          <button
            onClick={handleWhatsApp}
            disabled={waStatus === 'sharing'}
            title="Share food log via WhatsApp"
            style={{
              padding: '5px 14px', fontSize: 12,
              background: waStatus === 'sent' ? '#25D366' : '#2d2418',
              color: waStatus === 'sent' ? '#fff' : '#25D366',
              border: `1.5px solid ${waStatus === 'error' ? '#d45c5c' : '#25D366'}`,
              borderRadius: 20,
              cursor: waStatus === 'sharing' ? 'wait' : 'pointer',
              fontFamily: 'inherit', letterSpacing: 1,
              opacity: waStatus === 'sharing' ? 0.6 : 1, transition: 'all 0.2s',
            }}
          >
            {waStatus === 'sharing' ? 'Opening…' : waStatus === 'sent' ? '✓ Shared!' : '📱 WhatsApp'}
          </button>
        </div>
      </div>

      {/* WhatsApp error banner */}
      {waStatus === 'error' && waError && (
        <div style={{
          background: '#fff5f5', border: '1.5px solid #d45c5c',
          borderRadius: 8, padding: '10px 16px', marginBottom: 12,
          fontSize: 13, color: '#8b4040',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span>⚠ {waError}</span>
          <button
            onClick={() => setWaStatus('idle')}
            style={{
              background: 'none', border: 'none', color: '#8b4040',
              cursor: 'pointer', fontSize: 16, lineHeight: 1,
            }}
          >×</button>
        </div>
      )}

      {/* Timeline feed */}
      <div style={{
        background: '#fff', border: '1.5px solid #e8dcc8',
        borderRadius: 10, padding: '16px 20px', marginBottom: 20, minHeight: 120,
      }}>
        <div style={{
          fontSize: 10, letterSpacing: 3, textTransform: 'uppercase',
          color: '#9a7d5a', marginBottom: 12,
        }}>
          Today's Log
        </div>

        {logs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '28px 0', color: '#c8b89a' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>✦</div>
            <div style={{ fontSize: 14 }}>Nothing logged yet today</div>
            <div style={{ fontSize: 12, marginTop: 4 }}>
              Tap the <strong style={{ color: '#c8a96e' }}>+</strong> button whenever something comes up
            </div>
          </div>
        ) : (
          logs.map(item => (
            <FeedItem
              key={item.id}
              item={item}
              onDelete={id => deleteLog(today, id)}
            />
          ))
        )}
      </div>

      {/* End-of-day symptom tags */}
      <div style={{
        background: '#fff', border: '1.5px solid #e8dcc8',
        borderTop: '4px solid #d45c5c', borderRadius: 10, padding: '16px 20px',
      }}>
        <div style={{
          fontSize: 10, letterSpacing: 3, textTransform: 'uppercase',
          color: '#d45c5c', marginBottom: 4, fontWeight: 'bold',
        }}>
          ⚠️ Symptoms Today
        </div>
        <div style={{ fontSize: 12, color: '#9a7d5a', marginBottom: 12 }}>
          Tap to mark any symptoms you've noticed today
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
          {SYMPTOM_TAGS.map(s => {
            const active  = symptoms.includes(s);
            const isNone  = s === 'None today';
            return (
              <button
                key={s}
                onClick={() => toggleSymptom(today, s)}
                style={{
                  padding: '6px 13px', fontSize: 13,
                  background: active ? (isNone ? '#5a9e8e' : '#d45c5c') : '#fff9f9',
                  color:      active ? '#fff' : '#8b4040',
                  border:     `1.5px solid ${active ? (isNone ? '#5a9e8e' : '#d45c5c') : '#e8b8b8'}`,
                  borderRadius: 6, cursor: 'pointer',
                  fontFamily: 'inherit', transition: 'all 0.15s',
                }}
              >
                {active ? '✓ ' : ''}{s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick-add FAB */}
      <QuickAdd onSave={item => addLog(today, item)} />

      {/* All-entries table */}
      <DailyTable entries={entries} />
    </div>
  );
}
