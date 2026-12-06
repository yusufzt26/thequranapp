// Compare what the learner recited (speech-recognition output) with the
// expected verse words. Pure functions, no network, easy to test.

// Arabic diacritics, Quranic annotation marks and tatweel.
const STRIP = /[ؐ-ًؚ-ٟۖ-ۭـ࣓-ࣿ]/g;

export function normalizeArabic(word) {
  return (word || '')
    .replace(/ٰ/g, 'ا') // dagger alif -> alif
    .replace(STRIP, '')
    .replace(/[ٱأإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ء/g, '')
    .replace(/[^ء-ي]/g, '') // keep Arabic letters only
    // Long-vowel alif is written inconsistently between Uthmani and
    // modern spelling (e.g. الرحمٰن / الرحمن), so drop it for matching.
    .replace(/ا/g, (m, i) => (i === 0 ? m : ''));
}

function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return dp[a.length][b.length];
}

export function similarity(a, b) {
  if (!a && !b) return 1;
  const d = editDistance(a, b);
  return 1 - d / Math.max(a.length, b.length);
}

export function splitWords(text) {
  return (text || '').split(/\s+/).map(normalizeArabic).filter(Boolean);
}

/**
 * Align expected words with heard words.
 * Returns { words: [{ index, status, heard }], extra: [heard...], score }
 * status: 'correct' | 'close' | 'wrong' | 'missed'
 */
export function compareRecitation(expectedWords, heardText) {
  const exp = expectedWords.map(normalizeArabic);
  const raw = (heardText || '').split(/\s+/).filter((w) => normalizeArabic(w));
  const heard = raw.map(normalizeArabic);
  const n = exp.length;
  const m = heard.length;
  const GAP = 1;
  const cost = (i, j) => {
    const s = similarity(exp[i], heard[j]);
    return s >= 0.8 ? 0 : s >= 0.5 ? 0.6 : 1.4;
  };
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  const bt = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(''));
  for (let i = 1; i <= n; i++) { dp[i][0] = i * GAP; bt[i][0] = 'up'; }
  for (let j = 1; j <= m; j++) { dp[0][j] = j * GAP; bt[0][j] = 'left'; }
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const diag = dp[i - 1][j - 1] + cost(i - 1, j - 1);
      const up = dp[i - 1][j] + GAP;
      const left = dp[i][j - 1] + GAP;
      const best = Math.min(diag, up, left);
      dp[i][j] = best;
      bt[i][j] = best === diag ? 'diag' : best === up ? 'up' : 'left';
    }
  }
  const words = new Array(n);
  const extra = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    const dir = bt[i][j];
    if (dir === 'diag') {
      const s = similarity(exp[i - 1], heard[j - 1]);
      words[i - 1] = {
        index: i - 1,
        heard: raw[j - 1],
        status: s >= 0.8 ? 'correct' : s >= 0.5 ? 'close' : 'wrong',
      };
      i--; j--;
    } else if (dir === 'up') {
      words[i - 1] = { index: i - 1, heard: null, status: 'missed' };
      i--;
    } else {
      extra.unshift(raw[j - 1]);
      j--;
    }
  }
  const points = words.reduce(
    (sum, w) => sum + (w.status === 'correct' ? 1 : w.status === 'close' ? 0.5 : 0),
    0,
  );
  const score = n ? Math.round((points / n) * 100) : 0;
  return { words, extra, score };
}

// 1-5 marks and a plain verdict for a recitation score (0-100).
export function rating(score, wrongCount) {
  if (score >= 95) return { marks: 5, title: 'Excellent! Your recitation is correct.', say: 'Excellent! Five out of five. Your recitation is correct.' };
  if (score >= 80) return { marks: 4, title: 'Very good, almost correct.', say: `Very good. Four out of five. Check ${wrongCount === 1 ? 'one word' : wrongCount + ' words'}.` };
  if (score >= 60) return { marks: 3, title: 'Good, but some words need work.', say: 'Good. Three out of five. Some words need practice.' };
  if (score >= 35) return { marks: 2, title: 'Not correct yet. Keep practising.', say: 'Two out of five. Listen to the verse again and try once more.' };
  return { marks: 1, title: 'Not matching this verse yet.', say: 'One out of five. Listen to the verse first, then recite it again slowly.' };
}
