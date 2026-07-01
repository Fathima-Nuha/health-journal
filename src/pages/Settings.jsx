import { useState, useEffect } from 'react';
import { getPhotoCount } from '../hooks/usePhotos';
import { DEFAULT_MODEL_ANALYSIS, DEFAULT_MODEL_CHAT } from '../utils/constants';

const API_KEY_STORAGE = 'hj_claude_key';

export default function Settings() {
  const [key, setKey]       = useState('');
  const [saved, setSaved]   = useState(false);
  const [visible, setVisible] = useState(false);
  const [photoCount, setPhotoCount] = useState(0);
  const [storageKB, setStorageKB]   = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem(API_KEY_STORAGE) || '';
    setKey(stored);
    getPhotoCount().then(setPhotoCount);

    try {
      let total = 0;
      for (const k in localStorage) {
        if (Object.prototype.hasOwnProperty.call(localStorage, k)) {
          total += (localStorage.getItem(k)?.length || 0) * 2;
        }
      }
      setStorageKB(Math.round(total / 1024));
    } catch { /* noop */ }
  }, []);

  const saveKey = () => {
    localStorage.setItem(API_KEY_STORAGE, key.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const clearAll = () => {
    if (!window.confirm('This will permanently delete ALL journal entries. Are you sure?')) return;
    localStorage.removeItem('health_journal_entries');
    localStorage.removeItem(API_KEY_STORAGE);
    window.location.reload();
  };

  return (
    <div style={{ animation: 'fadeIn 0.3s ease', maxWidth: 560 }}>

      {/* API Key */}
      <div style={{
        background: '#fff', border: '1.5px solid #e8dcc8',
        borderTop: '4px solid #c8a96e', borderRadius: 8,
        padding: '18px 20px', marginBottom: 16,
      }}>
        <div style={{
          fontSize: 11, letterSpacing: 2, textTransform: 'uppercase',
          color: '#c8a96e', fontWeight: 'bold', marginBottom: 4,
        }}>
          🔑 Claude API Key
        </div>
        <div style={{ fontSize: 12, color: '#9a7d5a', marginBottom: 14, lineHeight: 1.6 }}>
          Your key is stored only in this browser. It is sent directly to Anthropic's servers
          — never to any intermediate server. Get your key at{' '}
          <a href="https://console.anthropic.com" target="_blank" rel="noreferrer"
            style={{ color: '#c8a96e' }}>
            console.anthropic.com
          </a>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
          <input
            type={visible ? 'text' : 'password'}
            value={key}
            onChange={e => { setKey(e.target.value); setSaved(false); }}
            placeholder="sk-ant-api03-…"
            style={{
              flex: 1, padding: '9px 12px',
              border: '1.5px solid #c8a96e66', borderRadius: 6,
              fontFamily: 'monospace', fontSize: 13,
              color: '#2d2418', background: '#fff',
            }}
          />
          <button
            onClick={() => setVisible(v => !v)}
            style={{
              padding: '9px 12px', background: '#fff',
              border: '1.5px solid #e8dcc8', borderRadius: 6,
              cursor: 'pointer', fontFamily: 'inherit', fontSize: 12, color: '#9a7d5a',
            }}
          >
            {visible ? 'Hide' : 'Show'}
          </button>
        </div>

        <button onClick={saveKey} style={{
          padding: '9px 28px',
          background: saved ? '#5a9e8e' : '#2d2418',
          color: '#faf8f5', border: 'none', borderRadius: 6,
          cursor: 'pointer', fontFamily: 'inherit', fontSize: 13,
          fontWeight: 'bold', transition: 'background 0.3s',
        }}>
          {saved ? '✓ Saved' : 'Save Key'}
        </button>
      </div>

      {/* AI Models */}
      <div style={{
        background: '#fff', border: '1.5px solid #e8dcc8',
        borderRadius: 8, padding: '18px 20px', marginBottom: 16,
      }}>
        <div style={{
          fontSize: 11, letterSpacing: 2, textTransform: 'uppercase',
          color: '#9a7d5a', fontWeight: 'bold', marginBottom: 12,
        }}>
          🤖 AI Models
        </div>
        <div style={{ display: 'grid', gap: 10 }}>
          {[
            { label: 'Full Analysis', model: DEFAULT_MODEL_ANALYSIS, note: 'Deep, thorough — uses claude-opus' },
            { label: 'Chat',          model: DEFAULT_MODEL_CHAT,     note: 'Fast responses — uses claude-sonnet' },
          ].map(m => (
            <div key={m.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 'bold', color: '#2d2418' }}>{m.label}</div>
                <div style={{ fontSize: 11, color: '#9a7d5a' }}>{m.note}</div>
              </div>
              <code style={{
                fontSize: 11, padding: '3px 8px',
                background: '#f5f0e8', borderRadius: 4, color: '#7a5c30',
              }}>
                {m.model}
              </code>
            </div>
          ))}
        </div>
      </div>

      {/* Storage info */}
      <div style={{
        background: '#fff', border: '1.5px solid #e8dcc8',
        borderRadius: 8, padding: '18px 20px', marginBottom: 16,
      }}>
        <div style={{
          fontSize: 11, letterSpacing: 2, textTransform: 'uppercase',
          color: '#9a7d5a', fontWeight: 'bold', marginBottom: 12,
        }}>
          💾 Storage Info
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
            <span style={{ color: '#9a7d5a' }}>Text entries (localStorage)</span>
            <span style={{ fontWeight: 'bold' }}>{storageKB} KB</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
            <span style={{ color: '#9a7d5a' }}>Photos stored (IndexedDB)</span>
            <span style={{ fontWeight: 'bold' }}>{photoCount} photo{photoCount !== 1 ? 's' : ''}</span>
          </div>
          <div style={{ fontSize: 11, color: '#b8a48a', marginTop: 4 }}>
            All data stays on this device. Nothing is uploaded to any server.
          </div>
        </div>
      </div>

      {/* Danger zone */}
      <div style={{
        background: '#fff', border: '1.5px solid #f0b8b8',
        borderTop: '4px solid #d45c5c', borderRadius: 8, padding: '18px 20px',
      }}>
        <div style={{
          fontSize: 11, letterSpacing: 2, textTransform: 'uppercase',
          color: '#d45c5c', fontWeight: 'bold', marginBottom: 8,
        }}>
          ⚠️ Danger Zone
        </div>
        <div style={{ fontSize: 12, color: '#9a7d5a', marginBottom: 12 }}>
          Clears all journal entries and settings permanently from this browser.
        </div>
        <button onClick={clearAll} style={{
          padding: '8px 20px', background: '#fff',
          color: '#d45c5c', border: '1.5px solid #d45c5c',
          borderRadius: 6, cursor: 'pointer',
          fontFamily: 'inherit', fontSize: 13,
        }}>
          Clear All Data
        </button>
      </div>
    </div>
  );
}
