import { useState, useRef, useEffect } from 'react';
import { displayDate } from '../utils/dateUtils';
import { CLAUDE_API_URL, DEFAULT_MODEL_ANALYSIS, DEFAULT_MODEL_CHAT } from '../utils/constants';
import AIReport from '../components/AIReport';

const API_KEY_STORAGE = 'hj_claude_key';

function getApiKey() {
  return localStorage.getItem(API_KEY_STORAGE) || '';
}

function buildJournalSummary(entries) {
  return Object.values(entries)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(e => {
      const logLines = (e.logs || []).map(l => {
        const symp = l.symptom
          ? `\n    → Symptom: ${l.symptom.text || '(no description)'}${l.symptom.photoId ? ' [photo attached]' : ''}`
          : '';
        return `  [${l.time}] ${l.category.toUpperCase()}: ${l.text}${symp}`;
      }).join('\n');

      return [
        `Date: ${e.date}`,
        `Timeline:\n${logLines || '  (no entries)'}`,
        `End-of-day symptoms: ${(e.symptoms || []).join(', ') || 'none recorded'}`,
      ].join('\n');
    })
    .join('\n\n---\n\n');
}

async function callClaude(apiKey, model, system, messages, maxTokens = 4096) {
  const body = { model, max_tokens: maxTokens, messages };
  if (system) body.system = system;

  const res = await fetch(CLAUDE_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-allow-browser': 'true',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${res.status}`);
  }

  const data = await res.json();
  return data.content?.map(c => c.text || '').join('\n') || '';
}

export default function AIPage({ entries }) {
  const [mode, setMode]           = useState('full');
  const [analysis, setAnalysis]   = useState(null);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  const allEntries   = Object.values(entries);
  const daysLogged   = allEntries.length;
  const symptomDays  = allEntries.filter(e =>
    e.symptoms?.some(s => s !== 'None today') || e.logs?.some(l => l.symptom)
  ).length;
  const totalLogs    = allEntries.reduce((s, e) => s + (e.logs?.length || 0), 0);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const runAnalysis = async () => {
    const apiKey = getApiKey();
    if (!apiKey) {
      setError('No API key found. Please add your Claude API key in Settings.');
      return;
    }
    if (!daysLogged) {
      setError('No entries yet. Start logging on the Today tab first.');
      return;
    }

    setLoading(true);
    setError(null);
    setAnalysis(null);

    const journalText = buildJournalSummary(entries);
    const prompt = `You are a health pattern analyst helping a patient and their doctor understand a 4-month self-diagnosis journal. The patient logs food, activities, thoughts, and symptoms throughout the day with timestamps. They have allergies and skin issues.

Journal data (${daysLogged} days, ${symptomDays} days with symptoms, ${totalLogs} timeline entries):

${journalText}

Analyse this data and provide a structured report with EXACTLY these ## headings (use them precisely):

## 🔍 Pattern Overview
Brief summary of what the data reveals overall.

## 🍽️ Food-Related Triggers
Which foods appear most on symptom days. Flag common allergens (dairy, wheat, nuts, eggs, fish, spicy foods, processed foods). Reference specific dates where relevant.

## 🏃 Activity & Environment Triggers
Correlations with activities, sun exposure, outdoor time, dust, chemicals. Which activities precede symptom entries.

## 🧠 Stress & Mood Correlation
How anxiety, stress, and low mood entries from the thought log map to symptom flares. Reference specific patterns.

## 📅 Timing Patterns
When symptoms cluster — time of day, after meals, weekdays vs weekends, morning vs evening.

## ⚠️ Top 5 Suspected Triggers
Numbered list — ranked by strength of evidence in the data. Include brief reasoning for each.

## 💡 Questions for Your Doctor
Specific suggested tests and investigations (allergy panels, patch testing, food elimination, blood tests, etc.) based on the patterns found.

## 🌿 Immediate Lifestyle Adjustments
Practical, specific changes to try this week based on the data.

Be warm, specific, and reference actual entries and dates where possible. Use **bold** for key terms.`;

    try {
      const text = await callClaude(
        apiKey,
        DEFAULT_MODEL_ANALYSIS,
        null,
        [{ role: 'user', content: prompt }],
        4096
      );
      setAnalysis(text);
    } catch (e) {
      setError(e.message || 'Analysis failed. Please try again.');
    }
    setLoading(false);
  };

  const sendChat = async () => {
    const apiKey = getApiKey();
    if (!apiKey) { setError('No API key. Please add it in Settings.'); return; }
    if (!chatInput.trim() || chatLoading) return;

    const userMsg = chatInput.trim();
    setChatInput('');
    const newHistory = [...chatHistory, { role: 'user', content: userMsg }];
    setChatHistory(newHistory);
    setChatLoading(true);

    const system = `You are a health pattern analyst. Here is the patient's journal data (${daysLogged} days):

${buildJournalSummary(entries)}

Answer questions specifically based on this data. Reference actual entries and dates. Be warm and supportive. For serious medical concerns remind them to consult their doctor.`;

    try {
      const text = await callClaude(
        apiKey,
        DEFAULT_MODEL_CHAT,
        system,
        newHistory,
        1024
      );
      setChatHistory([...newHistory, { role: 'assistant', content: text }]);
    } catch (e) {
      setChatHistory([...newHistory, { role: 'assistant', content: `Error: ${e.message}` }]);
    }
    setChatLoading(false);
  };

  const hasKey = !!getApiKey();

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {/* Mode selector */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { id: 'full', icon: '🔬', label: 'Full Analysis', desc: 'Deep dive into all your data' },
          { id: 'chat', icon: '💬', label: 'Ask Anything',  desc: 'Ask specific questions' },
        ].map(m => (
          <button key={m.id} onClick={() => setMode(m.id)} style={{
            padding: '11px 16px', textAlign: 'left',
            background: mode === m.id ? '#2d2418' : '#fff',
            color:      mode === m.id ? '#faf8f5' : '#2d2418',
            border: `1.5px solid ${mode === m.id ? '#c8a96e' : '#e8dcc8'}`,
            borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit',
            transition: 'all 0.2s',
          }}>
            <div style={{ fontSize: 13, fontWeight: 'bold' }}>{m.icon} {m.label}</div>
            <div style={{ fontSize: 11, opacity: 0.6, marginTop: 1 }}>{m.desc}</div>
          </button>
        ))}
      </div>

      {!hasKey && (
        <div style={{
          background: '#fffbee', border: '1.5px solid #c8a96e',
          borderRadius: 8, padding: 14, marginBottom: 16,
          fontSize: 13, color: '#7a5c30',
        }}>
          ⚠️ No Claude API key set. Go to <strong>Settings</strong> to add your key.
        </div>
      )}

      {/* ── Full Analysis ── */}
      {mode === 'full' && (
        <div>
          <div style={{
            background: '#fffdf5', border: '1.5px dashed #c8a96e',
            borderRadius: 8, padding: 13, marginBottom: 16,
            fontSize: 13, color: '#7a5c30',
          }}>
            <strong>🤖 AI Pattern Analysis</strong> — Claude reads your entire journal and identifies likely triggers for your allergies and skin issues. Always share findings with your doctor.
          </div>

          {!analysis && !loading && (
            <div style={{ textAlign: 'center', padding: '44px 20px' }}>
              <div style={{ fontSize: 50, marginBottom: 12 }}>🔬</div>
              <div style={{ fontSize: 15, marginBottom: 6 }}>Ready to analyse your health data</div>
              <div style={{ fontSize: 13, color: '#9a7d5a', marginBottom: 24 }}>
                {daysLogged} days · {totalLogs} timeline entries · {symptomDays} symptom days
              </div>
              {daysLogged === 0 ? (
                <div style={{ fontSize: 13, color: '#d45c5c' }}>Please log at least one entry first.</div>
              ) : (
                <button onClick={runAnalysis} style={{
                  padding: '12px 44px', background: '#2d2418',
                  color: '#faf8f5', border: '2px solid #c8a96e',
                  borderRadius: 6, fontSize: 14, letterSpacing: 2,
                  textTransform: 'uppercase', cursor: 'pointer', fontFamily: 'inherit',
                }}>
                  Run AI Analysis
                </button>
              )}
            </div>
          )}

          {loading && (
            <div style={{ textAlign: 'center', padding: '56px 20px' }}>
              <div style={{
                width: 44, height: 44, margin: '0 auto 16px',
                border: '4px solid #e8dcc8', borderTopColor: '#c8a96e',
                borderRadius: '50%', animation: 'spin 1s linear infinite',
              }} />
              <div style={{ fontSize: 15, marginBottom: 5 }}>Analysing your health journal…</div>
              <div style={{ fontSize: 12, color: '#9a7d5a', animation: 'pulse 2s ease infinite' }}>
                Reading {daysLogged} days · Finding patterns · Identifying triggers
              </div>
            </div>
          )}

          {error && (
            <div style={{
              background: '#fde8e8', border: '1.5px solid #f0b8b8',
              borderRadius: 8, padding: 13, marginBottom: 16,
              color: '#c03030', fontSize: 13,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap',
            }}>
              {error}
              <button onClick={runAnalysis} style={{
                fontSize: 12, padding: '5px 14px', background: '#fff',
                color: '#c03030', border: '1px solid #d45c5c',
                borderRadius: 4, cursor: 'pointer', fontFamily: 'inherit',
              }}>
                Try Again
              </button>
            </div>
          )}

          {analysis && !loading && (
            <div>
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8,
              }}>
                <div style={{ fontSize: 12, color: '#9a7d5a' }}>
                  {daysLogged} days analysed · {symptomDays} symptom days
                </div>
                <button onClick={runAnalysis} style={{
                  fontSize: 12, padding: '5px 14px', background: '#fff',
                  color: '#9a7d5a', border: '1px solid #c8a96e',
                  borderRadius: 4, cursor: 'pointer', fontFamily: 'inherit',
                }}>
                  ↺ Refresh
                </button>
              </div>

              <AIReport markdown={analysis} />

              <div style={{
                background: '#fdf3f3', border: '1px solid #f0c8c8',
                borderRadius: 6, padding: 12, marginTop: 12,
                fontSize: 12, color: '#8b4040',
              }}>
                ⚕️ <strong>Medical disclaimer:</strong> AI-identified patterns are not a diagnosis. Share with your doctor for professional evaluation and testing.
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Chat ── */}
      {mode === 'chat' && (
        <div>
          <div style={{
            background: '#fffdf5', border: '1.5px dashed #c8a96e',
            borderRadius: 8, padding: 12, marginBottom: 16,
            fontSize: 13, color: '#7a5c30',
          }}>
            💬 <strong>Ask anything</strong> — "What did I eat before rash days?" · "Does stress trigger my symptoms?" · "What time do symptoms usually start?"
          </div>

          {/* Chat window */}
          <div style={{
            background: '#fff', border: '1.5px solid #e8dcc8',
            borderRadius: 8, minHeight: 200, maxHeight: 440,
            overflowY: 'auto', padding: 14, marginBottom: 11,
          }}>
            {chatHistory.length === 0 && (
              <div style={{ textAlign: 'center', padding: '32px 8px', color: '#9a7d5a' }}>
                <div style={{ fontSize: 28, marginBottom: 10 }}>💬</div>
                <div style={{ fontSize: 14, marginBottom: 14 }}>Ask me about your health patterns</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, justifyContent: 'center' }}>
                  {[
                    'What foods appeared most on symptom days?',
                    'Do I get worse after stress?',
                    'What is my most likely allergy trigger?',
                    'What time do symptoms usually appear?',
                  ].map(q => (
                    <button key={q} onClick={() => setChatInput(q)} style={{
                      padding: '5px 12px', fontSize: 12,
                      background: '#faf8f5', color: '#7a5c30',
                      border: '1px solid #c8a96e', borderRadius: 20,
                      cursor: 'pointer', fontFamily: 'inherit',
                    }}>
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {chatHistory.map((msg, i) => (
              <div key={i} style={{
                marginBottom: 13,
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                animation: 'fadeIn 0.22s ease',
              }}>
                <div style={{
                  maxWidth: '82%', padding: '10px 14px',
                  borderRadius: msg.role === 'user'
                    ? '12px 12px 3px 12px'
                    : '12px 12px 12px 3px',
                  background: msg.role === 'user' ? '#2d2418' : '#f5f0e8',
                  color:      msg.role === 'user' ? '#faf8f5' : '#2d2418',
                  fontSize: 14, lineHeight: 1.65,
                }}>
                  {msg.content.split('\n').map((line, li) =>
                    line
                      ? <p key={li} style={{ margin: '0 0 4px' }}>{line}</p>
                      : <div key={li} style={{ height: 4 }} />
                  )}
                </div>
              </div>
            ))}

            {chatLoading && (
              <div style={{ display: 'flex', gap: 5, padding: '5px 0' }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{
                    width: 7, height: 7, borderRadius: '50%',
                    background: '#c8a96e',
                    animation: `pulse 1.2s ease ${i * 0.2}s infinite`,
                  }} />
                ))}
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input row */}
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); } }}
              placeholder={daysLogged === 0 ? 'Log some entries first…' : 'Ask about your health patterns…'}
              disabled={daysLogged === 0 || chatLoading}
              style={{
                flex: 1, padding: '10px 14px',
                border: '1.5px solid #c8a96e', borderRadius: 6,
                fontFamily: 'inherit', fontSize: 14, color: '#2d2418',
                background: '#fff',
              }}
            />
            <button
              onClick={sendChat}
              disabled={!chatInput.trim() || chatLoading || daysLogged === 0}
              style={{
                padding: '10px 20px', background: '#2d2418',
                color: '#faf8f5', border: 'none', borderRadius: 6,
                cursor: 'pointer', fontSize: 14, fontFamily: 'inherit',
                opacity: (!chatInput.trim() || chatLoading) ? 0.4 : 1,
                transition: 'opacity 0.2s',
              }}
            >
              Send
            </button>
          </div>

          {chatHistory.length > 0 && (
            <button
              onClick={() => setChatHistory([])}
              style={{
                fontSize: 11, color: '#9a7d5a', background: 'none',
                border: 'none', cursor: 'pointer', marginTop: 6,
                fontFamily: 'inherit',
              }}
            >
              × Clear conversation
            </button>
          )}
        </div>
      )}
    </div>
  );
}
