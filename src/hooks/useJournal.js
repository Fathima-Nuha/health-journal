import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'health_journal_entries';

export function useJournal() {
  const [entries, setEntries] = useState({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setEntries(JSON.parse(raw));
    } catch (e) {
      console.error('Failed to load journal:', e);
    }
    setLoaded(true);
  }, []);

  const persist = useCallback((updated) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save journal — storage may be full:', e);
    }
  }, []);

  const addLog = useCallback((dateKey, item) => {
    setEntries(prev => {
      const entry = prev[dateKey] || { date: dateKey, logs: [], symptoms: [] };
      const updated = {
        ...prev,
        [dateKey]: {
          ...entry,
          logs: [...(entry.logs || []), item],
          savedAt: new Date().toISOString(),
        },
      };
      persist(updated);
      return updated;
    });
  }, [persist]);

  const deleteLog = useCallback((dateKey, id) => {
    setEntries(prev => {
      const entry = prev[dateKey];
      if (!entry) return prev;
      const updated = {
        ...prev,
        [dateKey]: { ...entry, logs: entry.logs.filter(l => l.id !== id) },
      };
      persist(updated);
      return updated;
    });
  }, [persist]);

  const toggleSymptom = useCallback((dateKey, symptom) => {
    setEntries(prev => {
      const entry = prev[dateKey] || { date: dateKey, logs: [], symptoms: [] };
      const syms = entry.symptoms || [];
      const updated = {
        ...prev,
        [dateKey]: {
          ...entry,
          symptoms: syms.includes(symptom)
            ? syms.filter(s => s !== symptom)
            : [...syms, symptom],
          savedAt: new Date().toISOString(),
        },
      };
      persist(updated);
      return updated;
    });
  }, [persist]);

  return { entries, loaded, addLog, deleteLog, toggleSymptom };
}
