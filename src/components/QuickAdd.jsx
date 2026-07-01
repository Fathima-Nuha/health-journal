import { useState, useRef, useEffect } from 'react';
import { TYPE_META, QUICK_CHIPS } from '../utils/constants';
import { timeNow } from '../utils/dateUtils';
import { savePhoto } from '../hooks/usePhotos';

export default function QuickAdd({ onSave }) {
  const [open, setOpen]           = useState(false);
  const [step, setStep]           = useState(1);
  const [category, setCategory]   = useState('food');
  const [text, setText]           = useState('');
  const [symptomText, setSymptomText] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [saving, setSaving]       = useState(false);
  const [saved, setSaved]         = useState(false);

  const textRef    = useRef(null);
  const symptomRef = useRef(null);
  const fileRef    = useRef(null);

  const meta = TYPE_META[category];

  useEffect(() => {
    if (!open) return;
    const ref = step === 1 ? textRef : symptomRef;
    const t = setTimeout(() => ref.current?.focus(), 80);
    return () => clearTimeout(t);
  }, [open, step, category]);

  const reset = () => {
    setStep(1);
    setText('');
    setSymptomText('');
    setPhotoFile(null);
    setPhotoPreview(null);
    setSaved(false);
  };

  const close = () => { setOpen(false); reset(); };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleNext = () => { if (text.trim()) setStep(2); };

  const handleSave = async (skipSymptom = false) => {
    if (!text.trim()) return;
    setSaving(true);

    let photoId = null;
    if (!skipSymptom && photoFile) {
      photoId = `photo_${Date.now()}`;
      await savePhoto(photoId, photoFile);
    }

    const hasSymptomContent = !skipSymptom && (symptomText.trim() || photoId);
    const symptom = hasSymptomContent
      ? { text: symptomText.trim(), photoId }
      : null;

    onSave({
      id: Date.now(),
      time: timeNow(),
      category,
      text: text.trim(),
      symptom,
    });

    setSaving(false);
    setSaved(true);
    setTimeout(reset, 900);
  };

  const handleChip = (chip) => {
    setText(t => t ? `${t}, ${chip}` : chip);
    textRef.current?.focus();
  };

  const panelWidth = Math.min(360, window.innerWidth - 32);

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => (open ? close() : setOpen(true))}
        aria-label="Quick add"
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 200,
          width: 58, height: 58, borderRadius: '50%',
          background: open ? '#9a7d5a' : '#2d2418',
          color: '#faf8f5', border: '3px solid #c8a96e',
          fontSize: 26, cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(0,0,0,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.2s',
        }}
      >
        {open ? '×' : '+'}
      </button>

      {/* Panel */}
      {open && (
        <div style={{
          position: 'fixed', bottom: 94, right: 24, zIndex: 199,
          width: panelWidth, background: '#fff',
          border: '1.5px solid #c8a96e', borderRadius: 14,
          boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
          overflow: 'hidden', animation: 'slideUp 0.22s ease',
        }}>

          {/* ── Step 1: What happened? ── */}
          {step === 1 && (
            <>
              {/* Category tabs */}
              <div style={{ display: 'flex', borderBottom: '1.5px solid #f0e8d8' }}>
                {Object.entries(TYPE_META).map(([k, m]) => (
                  <button key={k} onClick={() => { setCategory(k); setText(''); }} style={{
                    flex: 1, padding: '11px 4px',
                    background: category === k ? m.bg : '#faf8f5',
                    color: category === k ? m.color : '#9a7d5a',
                    border: 'none',
                    borderBottom: category === k ? `3px solid ${m.color}` : '3px solid transparent',
                    cursor: 'pointer', fontFamily: 'inherit', fontSize: 20,
                    transition: 'all 0.15s',
                  }} title={m.label}>
                    {m.icon}
                  </button>
                ))}
              </div>

              <div style={{ padding: '14px 16px 16px', background: meta.bg }}>
                <div style={{
                  fontSize: 11, letterSpacing: 2, textTransform: 'uppercase',
                  color: meta.color, marginBottom: 10, fontWeight: 'bold',
                }}>
                  {meta.icon} Log {meta.label}
                </div>

                {/* Quick chips */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 10 }}>
                  {QUICK_CHIPS[category].map(c => (
                    <button key={c} onClick={() => handleChip(c)} style={{
                      padding: '3px 9px', fontSize: 11,
                      background: text.includes(c) ? meta.color : '#fff',
                      color: text.includes(c) ? '#fff' : meta.color,
                      border: `1px solid ${meta.color}55`,
                      borderRadius: 20, cursor: 'pointer', fontFamily: 'inherit',
                      transition: 'all 0.1s',
                    }}>{c}</button>
                  ))}
                </div>

                <textarea
                  ref={textRef}
                  value={text}
                  onChange={e => setText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleNext(); } }}
                  placeholder={meta.placeholder}
                  rows={2}
                  style={{
                    width: '100%', padding: '9px 12px',
                    border: `1.5px solid ${meta.color}66`,
                    borderRadius: 8, fontFamily: 'inherit',
                    fontSize: 13, lineHeight: 1.55, resize: 'none',
                    background: '#fff', color: '#2d2418', boxSizing: 'border-box',
                  }}
                />

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                  <button onClick={handleNext} disabled={!text.trim()} style={{
                    padding: '8px 22px', background: meta.color,
                    color: '#fff', border: 'none', borderRadius: 6,
                    fontSize: 13, cursor: text.trim() ? 'pointer' : 'not-allowed',
                    fontFamily: 'inherit', fontWeight: 'bold',
                    opacity: text.trim() ? 1 : 0.45, transition: 'all 0.2s',
                  }}>
                    Next →
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ── Step 2: Any symptoms? ── */}
          {step === 2 && (
            <div style={{ padding: 16, background: '#fffbf8' }}>

              {/* Summary of what was logged */}
              <div style={{
                fontSize: 12, color: '#9a7d5a', marginBottom: 12,
                padding: '6px 10px', background: '#f5ede0',
                borderRadius: 6, display: 'flex', gap: 6, alignItems: 'flex-start',
              }}>
                <span>{meta.icon}</span>
                <span style={{ lineHeight: 1.4 }}>{text}</span>
              </div>

              <div style={{ fontSize: 13, fontWeight: 'bold', color: '#d45c5c', marginBottom: 5 }}>
                ⚠️ Any symptoms after this?
              </div>
              <div style={{ fontSize: 11, color: '#9a7d5a', marginBottom: 10 }}>
                Describe how you feel — or tap Skip if nothing happened.
              </div>

              <textarea
                ref={symptomRef}
                value={symptomText}
                onChange={e => setSymptomText(e.target.value)}
                placeholder="e.g. Itchy throat, redness on arm, rash…"
                rows={2}
                style={{
                  width: '100%', padding: '9px 12px',
                  border: '1.5px solid #d45c5c66',
                  borderRadius: 8, fontFamily: 'inherit',
                  fontSize: 13, lineHeight: 1.55, resize: 'none',
                  background: '#fff', color: '#2d2418', boxSizing: 'border-box',
                  marginBottom: 10,
                }}
              />

              {/* Photo picker */}
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14 }}>
                <button onClick={() => fileRef.current?.click()} style={{
                  padding: '7px 14px', background: '#fff',
                  color: '#9a7d5a', border: '1.5px solid #e8dcc8',
                  borderRadius: 6, cursor: 'pointer', fontFamily: 'inherit',
                  fontSize: 12, display: 'flex', alignItems: 'center', gap: 5,
                }}>
                  📷 {photoFile ? 'Change photo' : 'Add photo'}
                </button>
                <input
                  ref={fileRef} type="file" accept="image/*"
                  capture="environment"
                  onChange={handlePhotoChange}
                  style={{ display: 'none' }}
                />
                {photoPreview && (
                  <img src={photoPreview} alt="Preview" style={{
                    width: 48, height: 48, objectFit: 'cover',
                    borderRadius: 6, border: '1.5px solid #e8dcc8',
                  }} />
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }}>
                <button onClick={() => setStep(1)} style={{
                  padding: '7px 14px', background: '#fff', color: '#9a7d5a',
                  border: '1.5px solid #e8dcc8', borderRadius: 6,
                  cursor: 'pointer', fontFamily: 'inherit', fontSize: 12,
                }}>
                  ← Back
                </button>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => handleSave(true)} style={{
                    padding: '7px 14px', background: '#fff', color: '#9a7d5a',
                    border: '1.5px solid #e8dcc8', borderRadius: 6,
                    cursor: 'pointer', fontFamily: 'inherit', fontSize: 12,
                  }}>
                    Skip
                  </button>
                  <button onClick={() => handleSave(false)} disabled={saving} style={{
                    padding: '7px 22px',
                    background: saved ? '#5a9e8e' : '#d45c5c',
                    color: '#fff', border: 'none', borderRadius: 6,
                    cursor: saving ? 'not-allowed' : 'pointer',
                    fontFamily: 'inherit', fontSize: 13, fontWeight: 'bold',
                    transition: 'all 0.2s',
                  }}>
                    {saved ? '✓ Saved!' : saving ? '…' : 'Add'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
