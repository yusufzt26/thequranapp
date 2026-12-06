import { useCallback, useState } from 'react';

export function useLocalState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem('qla:' + key);
      if (raw == null) return initial;
      const parsed = JSON.parse(raw);
      return initial && typeof initial === 'object' && !Array.isArray(initial) ? { ...initial, ...parsed } : parsed;
    } catch { return initial; }
  });
  const set = useCallback((v) => {
    setValue(v);
    try { localStorage.setItem('qla:' + key, JSON.stringify(v)); } catch { /* storage full or blocked */ }
  }, [key]);
  return [value, set];
}

export const MASTERED = 90;

// Best recitation score per verse, kept on this device.
export function useProgress() {
  const [scores, setScores] = useLocalState('scores', {});
  return {
    best: (key) => scores[key] ?? null,
    isMastered: (key) => (scores[key] ?? 0) >= MASTERED,
    countFor: (chapterId) => Object.entries(scores).filter(([k, s]) => k.startsWith(chapterId + ':') && s >= MASTERED).length,
    total: () => Object.values(scores).filter((s) => s >= MASTERED).length,
    record: (key, score) => { if (score > (scores[key] ?? -1)) setScores({ ...scores, [key]: score }); },
  };
}
