import { compareRecitation, normalizeArabic } from '../src/lib/compare.js';
import assert from 'node:assert';
// Generic (non-Quranic) Arabic test phrases.
const exp = ['ذَهَبَ', 'الوَلَدُ', 'إِلَى', 'المَدْرَسَةِ', 'صَبَاحًا'];
let r = compareRecitation(exp, 'ذهب الولد الى المدرسة صباحا');
assert.deepEqual(r.words.map(w=>w.status), ['correct','correct','correct','correct','correct']); assert.equal(r.score,100);
r = compareRecitation(exp, 'ذهب الولد المدرسة صباحا');
assert.deepEqual(r.words.map(w=>w.status), ['correct','correct','missed','correct','correct']);
r = compareRecitation(exp, 'ذهب البنت الى المدرسه صباحا');
assert.equal(r.words[1].status !== 'correct', true);
r = compareRecitation(exp, 'ذهب الولد الى المدرسة كثيرا صباحا');
assert.deepEqual(r.extra, ['كثيرا']);
r = compareRecitation(exp, '');
assert.ok(r.words.every(w=>w.status==='missed'));
assert.equal(normalizeArabic('ٱلرَّحْمَٰنِ'), normalizeArabic('الرحمن'));
console.log('all compare tests passed');
