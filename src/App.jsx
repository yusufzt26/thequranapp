import { useEffect, useMemo, useRef, useState } from 'react';
import { getChapters, getChapterVerses, getTranslations, RECITERS } from './lib/quranApi';
import { useLocalState, useProgress } from './lib/store';
import { phoneSpeechSupported } from './lib/phoneSpeech';
import VerseCard from './components/VerseCard';
import TajweedLegend from './components/TajweedLegend';
import Beginner from './components/Beginner';
import './App.css';

export const MAKER = 'Afrin Yusuf Dharwad';
export const DEDICATION = 'In loving memory of Late Mr. Ayub Khan Pathan';

const WORD_LANGS = [
  { code: 'en', name: 'English' },
  { code: 'ur', name: 'Urdu' },
  { code: 'hi', name: 'Hindi' },
  { code: 'bn', name: 'Bengali' },
  { code: 'ta', name: 'Tamil' },
  { code: 'id', name: 'Indonesian' },
  { code: 'tr', name: 'Turkish' },
];

export default function App() {
  const [chapters, setChapters] = useState([]);
  const [translations, setTranslations] = useState([]);
  const [chapterId, setChapterId] = useLocalState('chapter', null);
  const [mode, setMode] = useLocalState('mode', 'beginner');
  const [settings, setSettings] = useLocalState('settings', {
    reciter: RECITERS[0].id,
    translationId: 20,
    wordLang: 'en',
    speed: 1,
    showTranslation: false,
    showTransliteration: false,
    wordByWord: false,
    tajweed: false,
    checker: phoneSpeechSupported() ? 'phone' : 'model',
  });
  const [error, setError] = useState(null);
  const progress = useProgress();

  useEffect(() => {
    getChapters().then(setChapters).catch((e) => setError(e.message));
    getTranslations().then(setTranslations).catch(() => {});
  }, []);

  const set = (patch) => setSettings({ ...settings, ...patch });

  return (
    <div className="app">
      <header className="top">
        <nav className="tabs">
          <button className={mode === 'beginner' ? 'on' : ''} onClick={() => setMode('beginner')}>Start from Alif</button>
          <button className={mode === 'quran' ? 'on' : ''} onClick={() => { setMode('quran'); if (mode === 'quran') setChapterId(null); }}>Quran</button>
        </nav>
        <details className="settings">
          <summary>Settings</summary>
          <label>Reciter
            <select value={settings.reciter} onChange={(e) => set({ reciter: e.target.value })}>
              {RECITERS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </label>
          <label>Speed
            <select value={settings.speed} onChange={(e) => set({ speed: Number(e.target.value) })}>
              {[0.5, 0.75, 1, 1.25].map((s) => <option key={s} value={s}>{s}x</option>)}
            </select>
          </label>
          <label>Translation
            <select value={settings.translationId} onChange={(e) => set({ translationId: Number(e.target.value) })}>
              {translations.length === 0 && <option value={20}>Saheeh International (English)</option>}
              {translations.map((t) => (
                <option key={t.id} value={t.id}>{t.language}: {t.name}</option>
              ))}
            </select>
          </label>
          <label>Recitation checker
            <select value={settings.checker} onChange={(e) => set({ checker: e.target.value })}>
              {phoneSpeechSupported() && <option value="phone">Phone speech recognition (fast, recommended)</option>}
              <option value="model">Quran speech model (downloads ~40 MB, beta)</option>
            </select>
          </label>
          <p className="about">Quran Learning app, made by <strong>{MAKER}</strong>.<br /><em>{DEDICATION}</em></p>
          <label>Word meanings in
            <select value={settings.wordLang} onChange={(e) => set({ wordLang: e.target.value })}>
              {WORD_LANGS.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </label>
        </details>
      </header>

      {error && <p className="error">Could not reach the Quran data service: {error}. Check your connection and reload.</p>}

      {mode === 'beginner' ? (
        <Beginner onOpenQuran={() => { setChapterId(1); setMode('quran'); window.scrollTo(0, 0); }} />
      ) : !chapterId ? (
        <SurahList chapters={chapters} progress={progress} onPick={setChapterId} />
      ) : (
        <Reader
          chapter={chapters.find((c) => c.id === chapterId)}
          chapterId={chapterId}
          settings={settings}
          set={set}
          progress={progress}
          onNav={setChapterId}
        />
      )}

      <footer className="credits">
        <p className="maker">Made by <strong>{MAKER}</strong></p>
        <p className="dedication">{DEDICATION}</p>
        Text, word-by-word data and translations: <a href="https://quran.com" target="_blank" rel="noreferrer">Quran.com</a> API.
        Verse audio: <a href="https://everyayah.com" target="_blank" rel="noreferrer">EveryAyah.com</a>.
        Recitation checking: Tarteel whisper-tiny-ar-quran (runs on your device).
      </footer>
    </div>
  );
}

function SurahList({ chapters, progress, onPick }) {
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return chapters.filter((c) =>
      !s || String(c.id) === s || c.name_simple.toLowerCase().includes(s) ||
      c.translated_name?.name?.toLowerCase().includes(s) || c.name_arabic.includes(q.trim()));
  }, [chapters, q]);
  const totalDone = progress.total();
  return (
    <main>
      <section className="intro">
        <h1>Learn to recite the Quran</h1>
        <p>Pick a surah. Listen to each verse, tap any word to hear it and see how it is read,
          show the meaning when you need it, then recite it yourself and get each word checked.</p>
        {totalDone > 0 && <p className="stat">You have mastered {totalDone} of 6236 verses.</p>}
      </section>
      <input className="search" placeholder="Search surah by name or number" value={q} onChange={(e) => setQ(e.target.value)} />
      {chapters.length === 0 && <p className="muted">Loading surahs…</p>}
      <ul className="surahs">
        {list.map((c) => {
          const done = progress.countFor(c.id);
          return (
            <li key={c.id}>
              <button onClick={() => onPick(c.id)}>
                <span className="num">{c.id}</span>
                <span className="names">
                  <strong>{c.name_simple}</strong>
                  <small>{c.translated_name?.name} · {c.verses_count} verses</small>
                </span>
                <span className="arabic-name" lang="ar">{c.name_arabic}</span>
                {done > 0 && <span className="pct" title="Verses mastered">{Math.round((done / c.verses_count) * 100)}%</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

function Reader({ chapter, chapterId, settings, set, progress, onNav }) {
  const [verses, setVerses] = useState(null);
  const [error, setError] = useState(null);
  const [playingKey, setPlayingKey] = useState(null);
  const [continuous, setContinuous] = useState(false);
  const refs = useRef({});

  useEffect(() => {
    setVerses(null);
    setError(null);
    window.scrollTo(0, 0);
    getChapterVerses(chapterId, settings.translationId, settings.wordLang)
      .then(setVerses)
      .catch((e) => setError(e.message));
  }, [chapterId, settings.translationId, settings.wordLang]);

  useEffect(() => {
    if (playingKey) refs.current[playingKey]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [playingKey]);

  const onEnded = (key) => {
    if (!continuous || !verses) return setPlayingKey(null);
    const i = verses.findIndex((v) => v.key === key);
    setPlayingKey(verses[i + 1]?.key || null);
    if (!verses[i + 1]) setContinuous(false);
  };

  const toggle = (k) => set({ [k]: !settings[k] });

  return (
    <main>
      <div className="reader-head">
        <button disabled={chapterId <= 1} onClick={() => onNav(chapterId - 1)}>‹ Prev</button>
        <div>
          <h2>{chapter?.name_simple} <span lang="ar">{chapter?.name_arabic}</span></h2>
          <small>{chapter?.translated_name?.name} · {chapter?.verses_count} verses · {progress.countFor(chapterId)} mastered</small>
        </div>
        <button disabled={chapterId >= 114} onClick={() => onNav(chapterId + 1)}>Next ›</button>
      </div>

      <div className="toolbar">
        <button className={continuous ? 'on' : ''} onClick={() => {
          if (continuous) { setContinuous(false); setPlayingKey(null); }
          else if (verses?.length) { setContinuous(true); setPlayingKey(verses[0].key); }
        }}>{continuous ? '■ Stop' : '▶ Play surah'}</button>
        <button className={settings.showTranslation ? 'on' : ''} onClick={() => toggle('showTranslation')}>Meaning</button>
        <button className={settings.showTransliteration ? 'on' : ''} onClick={() => toggle('showTransliteration')}>How to read</button>
        <button className={settings.wordByWord ? 'on' : ''} onClick={() => toggle('wordByWord')}>Word by word</button>
        <button className={settings.tajweed ? 'on' : ''} onClick={() => toggle('tajweed')}>Tajweed colours</button>
      </div>
      {settings.tajweed && <TajweedLegend />}

      {error && <p className="error">Could not load this surah: {error}</p>}
      {!verses && !error && <p className="muted">Loading verses…</p>}
      {verses?.map((v) => (
        <div key={v.key} ref={(el) => (refs.current[v.key] = el)}>
          <VerseCard
            verse={v}
            settings={settings}
            playing={playingKey === v.key}
            onPlay={() => { setContinuous(false); setPlayingKey(playingKey === v.key ? null : v.key); }}
            onEnded={() => onEnded(v.key)}
            mastered={progress.isMastered(v.key)}
            onScore={(score) => progress.record(v.key, score)}
          />
        </div>
      ))}
    </main>
  );
}
