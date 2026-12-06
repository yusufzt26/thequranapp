// Arabic alphabet teaching data (general Arabic, not Quranic text).
export const FATHA = 'َ', KASRA = 'ِ', DAMMA = 'ُ';
export const FATHATAN = 'ً', KASRATAN = 'ٍ', DAMMATAN = 'ٌ';
export const SUKUN = 'ْ', SHADDA = 'ّ', TATWEEL = 'ـ';

// heavy: pronounced with a full, raised back of the tongue (isti'la letters).
// joins: false for letters that never connect to the letter after them.
export const LETTERS = [
  { ch: 'ا', name: 'Alif', ar: 'أَلِف', tr: 'a', tip: 'Carries a long "aa" sound or sits under/over a hamza. On its own it has no sound of its own.', joins: false },
  { ch: 'ب', name: 'Baa', ar: 'بَاء', tr: 'b', tip: 'Like "b" in "bat". Both lips close.' },
  { ch: 'ت', name: 'Taa', ar: 'تَاء', tr: 't', tip: 'Light "t". Tip of the tongue touches behind the upper front teeth.' },
  { ch: 'ث', name: 'Thaa', ar: 'ثَاء', tr: 'th', tip: 'Like "th" in "think". Tongue tip lightly between the teeth.' },
  { ch: 'ج', name: 'Jeem', ar: 'جِيم', tr: 'j', tip: 'Like "j" in "jam".' },
  { ch: 'ح', name: 'Haa', ar: 'حَاء', tr: 'ḥ', tip: 'A strong breathy "h" from the middle of the throat, like breathing on glasses. Not the same as ه.' },
  { ch: 'خ', name: 'Khaa', ar: 'خَاء', tr: 'kh', tip: 'Like "ch" in Scottish "loch", from the top of the throat. Heavy letter.', heavy: true },
  { ch: 'د', name: 'Daal', ar: 'دَال', tr: 'd', tip: 'Light "d".', joins: false },
  { ch: 'ذ', name: 'Dhaal', ar: 'ذَال', tr: 'dh', tip: 'Like "th" in "this". Tongue tip between the teeth.', joins: false },
  { ch: 'ر', name: 'Raa', ar: 'رَاء', tr: 'r', tip: 'A tapped "r", not rolled for long.', joins: false },
  { ch: 'ز', name: 'Zaay', ar: 'زَاي', tr: 'z', tip: 'Like "z" in "zoo".', joins: false },
  { ch: 'س', name: 'Seen', ar: 'سِين', tr: 's', tip: 'Light "s" like "sun".' },
  { ch: 'ش', name: 'Sheen', ar: 'شِين', tr: 'sh', tip: 'Like "sh" in "ship".' },
  { ch: 'ص', name: 'Saad', ar: 'صَاد', tr: 'ṣ', tip: 'A heavy, deep "s". Lift the back of the tongue. Heavy letter.', heavy: true },
  { ch: 'ض', name: 'Daad', ar: 'ضَاد', tr: 'ḍ', tip: 'A heavy "d" made with the side of the tongue against the upper molars. Heavy letter.', heavy: true },
  { ch: 'ط', name: 'Taa (heavy)', ar: 'طَاء', tr: 'ṭ', tip: 'A heavy, deep "t". Heavy letter.', heavy: true },
  { ch: 'ظ', name: 'Dhaa (heavy)', ar: 'ظَاء', tr: 'ẓ', tip: 'A heavy "th" as in "this", tongue tip between the teeth. Heavy letter.', heavy: true },
  { ch: 'ع', name: 'Ayn', ar: 'عَيْن', tr: 'ʿ', tip: 'Squeeze the middle of the throat. There is no English equivalent; listen carefully.' },
  { ch: 'غ', name: 'Ghayn', ar: 'غَيْن', tr: 'gh', tip: 'Like gargling, or the French "r", from the top of the throat. Heavy letter.', heavy: true },
  { ch: 'ف', name: 'Faa', ar: 'فَاء', tr: 'f', tip: 'Like "f". Upper teeth on the lower lip.' },
  { ch: 'ق', name: 'Qaaf', ar: 'قَاف', tr: 'q', tip: 'A deep "k" from the very back of the tongue. Heavy letter.', heavy: true },
  { ch: 'ك', name: 'Kaaf', ar: 'كَاف', tr: 'k', tip: 'Light "k" like "kite".' },
  { ch: 'ل', name: 'Laam', ar: 'لَام', tr: 'l', tip: 'Like "l" in "light".' },
  { ch: 'م', name: 'Meem', ar: 'مِيم', tr: 'm', tip: 'Like "m". Lips close.' },
  { ch: 'ن', name: 'Noon', ar: 'نُون', tr: 'n', tip: 'Like "n".' },
  { ch: 'ه', name: 'Haa (light)', ar: 'هَاء', tr: 'h', tip: 'Soft "h" like "hat", from the bottom of the throat.' },
  { ch: 'و', name: 'Waaw', ar: 'وَاو', tr: 'w', tip: 'Like "w". Also makes the long "oo" sound.', joins: false },
  { ch: 'ي', name: 'Yaa', ar: 'يَاء', tr: 'y', tip: 'Like "y". Also makes the long "ee" sound.' },
  { ch: 'ء', name: 'Hamzah', ar: 'هَمْزَة', tr: 'ʾ', tip: 'A short catch in the throat, like the break in "uh-oh".', joins: false, noForms: true },
];

// Letters with a consonant sound (Alif and Hamzah are handled separately in syllable drills).
export const CONSONANTS = LETTERS.filter((l) => l.ch !== 'ا' && l.ch !== 'ء');

export function forms(l) {
  if (l.noForms) return { isolated: l.ch };
  if (l.joins === false) return { isolated: l.ch, initial: l.ch, medial: TATWEEL + l.ch, final: TATWEEL + l.ch };
  return { isolated: l.ch, initial: l.ch + TATWEEL, medial: TATWEEL + l.ch + TATWEEL, final: TATWEEL + l.ch };
}

const V = { a: FATHA, i: KASRA, u: DAMMA };

// Romanised reading of a practice syllable, built from the letter's sound.
const vowelSyll = (l, v) => ({ text: l.ch + V[v], tr: l.tr + v });

export const LESSONS = [
  { id: 'letters', title: 'The letters', subtitle: 'Alif to Yaa: names and sounds', kind: 'letters' },
  { id: 'forms', title: 'Letter shapes', subtitle: 'How letters change when joined', kind: 'forms' },
  {
    id: 'harakat', title: 'Short vowels', subtitle: 'Fathah (a), Kasrah (i), Dammah (u)', kind: 'drill',
    intro: [
      { mark: 'بَ', name: 'Fathah', text: 'A small line above the letter: say a short "a". بَ = ba' },
      { mark: 'بِ', name: 'Kasrah', text: 'A small line below the letter: say a short "i". بِ = bi' },
      { mark: 'بُ', name: 'Dammah', text: 'A small curl above the letter: say a short "u". بُ = bu' },
    ],
    rows: CONSONANTS.map((l) => ['a', 'i', 'u'].map((v) => vowelSyll(l, v))),
  },
  {
    id: 'tanween', title: 'Tanween', subtitle: 'Double vowels: an, in, un', kind: 'drill',
    intro: [
      { mark: 'بً', name: 'Fathatan', text: 'Two lines above: say "an". بً = ban (usually written with an extra alif: بًا)' },
      { mark: 'بٍ', name: 'Kasratan', text: 'Two lines below: say "in". بٍ = bin' },
      { mark: 'بٌ', name: 'Dammatan', text: 'Two curls above: say "un". بٌ = bun' },
    ],
    rows: CONSONANTS.map((l) => [
      { text: l.ch + FATHATAN, tr: l.tr + 'an' },
      { text: l.ch + KASRATAN, tr: l.tr + 'in' },
      { text: l.ch + DAMMATAN, tr: l.tr + 'un' },
    ]),
  },
  {
    id: 'madd', title: 'Long vowels', subtitle: 'Stretch the sound for 2 counts', kind: 'drill',
    intro: [
      { mark: 'بَا', name: 'Alif after fathah', text: 'Stretch "a" to "aa": بَا = baa' },
      { mark: 'بِي', name: 'Yaa after kasrah', text: 'Stretch "i" to "ee": بِي = bee' },
      { mark: 'بُو', name: 'Waaw after dammah', text: 'Stretch "u" to "oo": بُو = boo' },
    ],
    rows: CONSONANTS.map((l) => [
      { text: l.ch + FATHA + 'ا', tr: l.tr + 'aa' },
      { text: l.ch + KASRA + 'ي', tr: l.tr + 'ee' },
      { text: l.ch + DAMMA + 'و', tr: l.tr + 'oo' },
    ]),
  },
  {
    id: 'sukun', title: 'Sukoon', subtitle: 'A letter with no vowel joins the sound before it', kind: 'drill',
    intro: [
      { mark: 'بْ', name: 'Sukoon', text: 'A small circle above means no vowel: stop on the letter. أَبْ = ab, إِبْ = ib, أُبْ = ub' },
    ],
    rows: CONSONANTS.map((l) => [
      { text: 'أَ' + l.ch + SUKUN, tr: 'a' + l.tr },
      { text: 'إِ' + l.ch + SUKUN, tr: 'i' + l.tr },
      { text: 'أُ' + l.ch + SUKUN, tr: 'u' + l.tr },
    ]),
  },
  {
    id: 'shadda', title: 'Shaddah', subtitle: 'A doubled letter: hold it twice', kind: 'drill',
    intro: [
      { mark: 'بَّ', name: 'Shaddah', text: 'A small "w" shape above means the letter is doubled: the first has sukoon, the second has the vowel. أَبَّ = ab-ba' },
    ],
    rows: CONSONANTS.map((l) => [
      { text: 'أَ' + l.ch + SHADDA + FATHA, tr: 'a' + l.tr + '-' + l.tr + 'a' },
      { text: 'أَ' + l.ch + SHADDA + KASRA, tr: 'a' + l.tr + '-' + l.tr + 'i' },
      { text: 'أَ' + l.ch + SHADDA + DAMMA, tr: 'a' + l.tr + '-' + l.tr + 'u' },
    ]),
  },
  { id: 'quiz', title: 'Letter quiz', subtitle: 'Listen or look, then pick the right letter', kind: 'quiz' },
  { id: 'firstwords', title: 'First Quran words', subtitle: 'Read real words from Al-Fatihah with recitation audio', kind: 'quranWords', chapter: 1 },
];
