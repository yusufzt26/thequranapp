// All Quran text, word data and translations come from the Quran.com API.
// Nothing here generates or edits Quranic text.
const API = 'https://api.quran.com/api/v4';
const WORD_AUDIO = 'https://audio.qurancdn.com/';
const cache = new Map();

async function getJson(url) {
  if (cache.has(url)) return cache.get(url);
  const p = fetch(url).then((r) => {
    if (!r.ok) throw new Error(`Request failed (${r.status})`);
    return r.json();
  });
  cache.set(url, p);
  p.catch(() => cache.delete(url));
  return p;
}

export async function getChapters(lang = 'en') {
  const data = await getJson(`${API}/chapters?language=${lang}`);
  return data.chapters;
}

export async function getTranslations() {
  const data = await getJson(`${API}/resources/translations`);
  return data.translations
    .map((t) => ({ id: t.id, name: t.name, author: t.author_name, language: t.language_name }))
    .sort((a, b) => a.language.localeCompare(b.language) || a.name.localeCompare(b.name));
}

export async function getChapterVerses(chapterId, translationId, wordLang = 'en') {
  const verses = [];
  let page = 1;
  let totalPages = 1;
  do {
    const url =
      `${API}/verses/by_chapter/${chapterId}?language=${wordLang}&words=true` +
      `&word_fields=text_uthmani,text_imlaei&fields=text_uthmani,text_uthmani_tajweed,text_imlaei_simple` +
      `&translations=${translationId}&per_page=50&page=${page}`;
    const data = await getJson(url);
    verses.push(...data.verses.map(mapVerse));
    totalPages = data.pagination?.total_pages || 1;
    page++;
  } while (page <= totalPages);
  return verses;
}

function stripFootnotes(html) {
  // Translations may contain <sup foot_note=...>1</sup>; show plain text only.
  const doc = new DOMParser().parseFromString(html || '', 'text/html');
  doc.querySelectorAll('sup').forEach((s) => s.remove());
  return doc.body.textContent.trim();
}

function mapVerse(v) {
  const words = (v.words || [])
    .filter((w) => w.char_type_name === 'word')
    .map((w) => ({
      position: w.position,
      text: w.text_uthmani,
      plain: w.text_imlaei || w.text_uthmani,
      transliteration: w.transliteration?.text || '',
      meaning: w.translation?.text || '',
      audio: w.audio_url ? WORD_AUDIO + w.audio_url : null,
    }));
  return {
    key: v.verse_key,
    number: v.verse_number,
    text: v.text_uthmani,
    tajweed: v.text_uthmani_tajweed,
    words,
    translation: stripFootnotes(v.translations?.[0]?.text),
  };
}

// Verse recitation audio from EveryAyah.com (one mp3 per verse).
export const RECITERS = [
  { id: 'Husary_Muallim_128kbps', name: 'Al-Husary (teaching, slow)' },
  { id: 'Husary_128kbps', name: 'Al-Husary' },
  { id: 'Alafasy_128kbps', name: 'Mishary Alafasy' },
  { id: 'Minshawy_Murattal_128kbps', name: 'Al-Minshawi' },
  { id: 'Abdul_Basit_Murattal_192kbps', name: 'Abdul Basit' },
];

export function verseAudioUrl(reciterId, verseKey) {
  const [s, a] = verseKey.split(':');
  return `https://everyayah.com/data/${reciterId}/${s.padStart(3, '0')}${a.padStart(3, '0')}.mp3`;
}

// Rebuild the tajweed-coloured verse from the API HTML, keeping only text and
// the <tajweed class="..."> markers (no other markup is trusted).
export function tajweedSegments(html) {
  const doc = new DOMParser().parseFromString(html || '', 'text/html');
  const out = [];
  const walk = (node, rule) => {
    node.childNodes.forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) out.push({ text: n.textContent, rule });
      else if (n.nodeType === Node.ELEMENT_NODE) {
        if (n.tagName.toLowerCase() === 'span' && n.classList.contains('end')) return;
        const cls = n.tagName.toLowerCase() === 'tajweed' ? n.getAttribute('class') : rule;
        walk(n, cls || rule);
      }
    });
  };
  walk(doc.body, null);
  return out;
}

export const TAJWEED_RULES = {
  ham_wasl: { label: 'Hamzat al-wasl (silent)', color: '#9aa0a6' },
  slnt: { label: 'Silent letter', color: '#9aa0a6' },
  laam_shamsiyah: { label: 'Lam shamsiyyah (silent lam)', color: '#9aa0a6' },
  madda_normal: { label: 'Madd (2 counts)', color: '#537fff' },
  madda_permissible: { label: 'Madd jaiz (2, 4 or 6)', color: '#4050ff' },
  madda_necessary: { label: 'Madd lazim (6 counts)', color: '#000ebc' },
  madda_obligatory: { label: 'Madd wajib (4 or 5)', color: '#2144c1' },
  qalaqah: { label: 'Qalqalah (echo)', color: '#dd0008' },
  ikhafa_shafawi: { label: 'Ikhfa shafawi', color: '#d500b7' },
  ikhafa: { label: 'Ikhfa (hidden noon)', color: '#9400a8' },
  iqlab: { label: 'Iqlab (noon to meem)', color: '#26bffd' },
  idgham_shafawi: { label: 'Idgham shafawi', color: '#58b800' },
  idgham_ghunnah: { label: 'Idgham with ghunnah', color: '#169777' },
  idgham_wo_ghunnah: { label: 'Idgham without ghunnah', color: '#169200' },
  idgham_mutajanisayn: { label: 'Idgham mutajanisayn', color: '#a1a1a1' },
  idgham_mutaqaribayn: { label: 'Idgham mutaqaribayn', color: '#a1a1a1' },
  ghunnah: { label: 'Ghunnah (2 counts nasal)', color: '#ff7e1e' },
};
