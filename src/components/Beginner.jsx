import { useEffect, useMemo, useState } from 'react';
import { LETTERS, LESSONS, forms, FATHA } from '../lib/alphabet';
import { speakArabic, arabicVoiceAvailable, installArabicVoice } from '../lib/speak';
import { getChapterVerses } from '../lib/quranApi';
import { useLocalState } from '../lib/store';

export default function Beginner({ onOpenQuran }) {
  const [done, setDone] = useLocalState('beginnerDone', {});
  const [lessonId, setLessonId] = useState(null);
  const [voiceOk, setVoiceOk] = useState(true);
  useEffect(() => { arabicVoiceAvailable().then(setVoiceOk); }, []);

  const lesson = LESSONS.find((l) => l.id === lessonId);
  const complete = () => { setDone({ ...done, [lessonId]: true }); setLessonId(null); window.scrollTo(0, 0); };
  const doneCount = LESSONS.filter((l) => done[l.id]).length;

  if (lesson) {
    return (
      <main className="beginner">
        <div className="reader-head">
          <button onClick={() => setLessonId(null)}>‹ Lessons</button>
          <div><h2>{lesson.title}</h2><small>{lesson.subtitle}</small></div>
          <span />
        </div>
        {lesson.kind === 'letters' && <LettersLesson />}
        {lesson.kind === 'forms' && <FormsLesson />}
        {lesson.kind === 'drill' && <DrillLesson lesson={lesson} />}
        {lesson.kind === 'quiz' && <Quiz onPass={complete} />}
        {lesson.kind === 'quranWords' && <QuranWords chapter={lesson.chapter} onOpenQuran={onOpenQuran} />}
        {lesson.kind !== 'quiz' && (
          <div className="lesson-done">
            <button className="primary" onClick={complete}>{done[lesson.id] ? '✓ Done, back to lessons' : 'I have practised this, mark as done'}</button>
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="beginner">
      <section className="intro">
        <h1>Start from Alif</h1>
        <p className="maker-intro">Quran Learning, by Afrin Yusuf Dharwad</p>
        <p className="dedication">In loving memory of Late Mr. Ayub Khan Pathan</p>
        <p>New to reading Arabic? Work through these lessons in order, like a Qaida. Tap any letter or syllable to hear it, and say it out loud after it.</p>
        <p className="stat">{doneCount} of {LESSONS.length} lessons done</p>
      </section>
      {!voiceOk && (
        <p className="notice">Your phone has no Arabic voice for letter sounds yet. <button onClick={installArabicVoice}>Install Arabic voice</button></p>
      )}
      <ol className="lessons">
        {LESSONS.map((l, i) => (
          <li key={l.id}>
            <button onClick={() => { setLessonId(l.id); window.scrollTo(0, 0); }} className={done[l.id] ? 'done' : ''}>
              <span className="num">{done[l.id] ? '✓' : i + 1}</span>
              <span className="names"><strong>{l.title}</strong><small>{l.subtitle}</small></span>
            </button>
          </li>
        ))}
      </ol>
      <p className="muted small">Letter and syllable sounds use your phone's Arabic voice. Quran words always use real recitation audio. A teacher is still the best way to perfect each sound.</p>
    </main>
  );
}

function LettersLesson() {
  const [sel, setSel] = useState(0);
  const l = LETTERS[sel];
  return (
    <>
      <div className="letter-card">
        <div className="big-letter" lang="ar">{l.ch}</div>
        <div className="letter-info">
          <h3>{l.name} <span lang="ar">{l.ar}</span> {l.heavy && <span className="tag">heavy</span>}</h3>
          <p><b>Sound:</b> {l.tr}</p>
          <p>{l.tip}</p>
          <div className="actions">
            <button onClick={() => speakArabic(l.ar)}>🔊 Name</button>
            {l.ch !== 'ا' && <button onClick={() => speakArabic(l.ch + FATHA)}>🔊 Sound</button>}
          </div>
          <div className="actions">
            <button disabled={sel === 0} onClick={() => setSel(sel - 1)}>‹ Previous</button>
            <button disabled={sel === LETTERS.length - 1} onClick={() => setSel(sel + 1)}>Next ›</button>
          </div>
        </div>
      </div>
      <div className="letter-grid" dir="rtl">
        {LETTERS.map((x, i) => (
          <button key={x.ch} lang="ar" className={i === sel ? 'active' : ''} onClick={() => { setSel(i); speakArabic(x.ar); }}>{x.ch}</button>
        ))}
      </div>
    </>
  );
}

function FormsLesson() {
  return (
    <>
      <p className="muted">Most letters join to the next letter and change shape. The six letters ا د ذ ر ز و never join to the letter after them.</p>
      <table className="forms">
        <thead><tr><th>Name</th><th>Alone</th><th>Start</th><th>Middle</th><th>End</th></tr></thead>
        <tbody>
          {LETTERS.filter((l) => !l.noForms).map((l) => {
            const f = forms(l);
            return (
              <tr key={l.ch} onClick={() => speakArabic(l.ar)}>
                <td>{l.name}</td>
                {['isolated', 'initial', 'medial', 'final'].map((k) => <td key={k} lang="ar" className="ar-cell">{f[k]}</td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}

function DrillLesson({ lesson }) {
  const [reveal, setReveal] = useState(true);
  const playRow = async (row) => {
    for (const s of row) { speakArabic(s.text); await new Promise((r) => setTimeout(r, 1100)); }
  };
  return (
    <>
      <div className="intro-cards">
        {lesson.intro.map((c) => (
          <div key={c.name} className="intro-card" onClick={() => speakArabic(c.mark)}>
            <span className="big-mark" lang="ar">{c.mark}</span>
            <div><strong>{c.name}</strong><p>{c.text}</p></div>
          </div>
        ))}
      </div>
      <div className="actions">
        <button className={reveal ? 'on' : ''} onClick={() => setReveal(!reveal)}>{reveal ? 'Hide reading help' : 'Show reading help'}</button>
        <span className="muted small">Read each one yourself first, then tap to check.</span>
      </div>
      <div className="drill">
        {lesson.rows.map((row, i) => (
          <div className="drill-row" key={i}>
            <button className="row-play" onClick={() => playRow(row)} aria-label="Play row">▶</button>
            {row.map((s) => (
              <button key={s.text} className="syll" onClick={() => speakArabic(s.text)}>
                <span lang="ar">{s.text}</span>
                {reveal && <small>{s.tr}</small>}
              </button>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

function shuffle(a) { return [...a].sort(() => Math.random() - 0.5); }

function makeQuestion() {
  const answer = LETTERS[Math.floor(Math.random() * LETTERS.length)];
  const options = shuffle([answer, ...shuffle(LETTERS.filter((l) => l !== answer)).slice(0, 3)]);
  const type = Math.random() < 0.5 ? 'listen' : 'name';
  return { answer, options, type };
}

function Quiz({ onPass }) {
  const TOTAL = 10;
  const [n, setN] = useState(0);
  const [score, setScore] = useState(0);
  const [q, setQ] = useState(makeQuestion);
  const [picked, setPicked] = useState(null);
  useEffect(() => { if (q.type === 'listen') speakArabic(q.answer.ar); }, [q]);

  if (n >= TOTAL) {
    const passed = score >= 8;
    return (
      <div className="quiz">
        <p className="score">{score} / {TOTAL}</p>
        <p>{passed ? 'Well done! You know your letters.' : 'Keep practising the letters lesson, then try again. You need 8 to pass.'}</p>
        <div className="actions">
          <button onClick={() => { setN(0); setScore(0); setPicked(null); setQ(makeQuestion()); }}>Try again</button>
          {passed && <button className="primary" onClick={onPass}>Finish lesson</button>}
        </div>
      </div>
    );
  }
  const pick = (l) => {
    if (picked) return;
    setPicked(l);
    if (l === q.answer) setScore(score + 1);
    speakArabic(q.answer.ar);
  };
  return (
    <div className="quiz">
      <p className="muted">Question {n + 1} of {TOTAL} · Score {score}</p>
      {q.type === 'listen' ? (
        <p className="q">Which letter did you hear? <button onClick={() => speakArabic(q.answer.ar)}>🔊 Play again</button></p>
      ) : (
        <p className="q">Which letter is <b>{q.answer.name}</b>?</p>
      )}
      <div className="quiz-options" dir="rtl">
        {q.options.map((o) => (
          <button key={o.ch} lang="ar" onClick={() => pick(o)}
            className={picked ? (o === q.answer ? 'right' : o === picked ? 'wrongpick' : '') : ''}>{o.ch}</button>
        ))}
      </div>
      {picked && (
        <div className="actions">
          <span>{picked === q.answer ? '✓ Correct!' : `✗ It was ${q.answer.name} (${q.answer.ch})`}</span>
          <button className="primary" onClick={() => { setN(n + 1); setPicked(null); setQ(makeQuestion()); }}>Next</button>
        </div>
      )}
    </div>
  );
}

let wordAudio = null;
function QuranWords({ chapter, onOpenQuran }) {
  const [verses, setVerses] = useState(null);
  const [err, setErr] = useState('');
  const [shown, setShown] = useState({});
  useEffect(() => { getChapterVerses(chapter, 20, 'en').then(setVerses).catch((e) => setErr(e.message)); }, [chapter]);
  const words = useMemo(() => (verses || []).flatMap((v) => v.words.map((w) => ({ ...w, id: v.key + ':' + w.position }))), [verses]);
  const play = (w) => { if (wordAudio) wordAudio.pause(); if (w.audio) { wordAudio = new Audio(w.audio); wordAudio.play().catch(() => {}); } };
  return (
    <>
      <p className="muted">These are the words of Surah Al-Fatihah. Try to read each word using what you learned, then tap Reveal to check and hear the correct recitation.</p>
      {err && <p className="error">Could not load words: {err}</p>}
      {!verses && !err && <p className="muted">Loading…</p>}
      <div className="first-words">
        {words.map((w) => (
          <div key={w.id} className="fw">
            <span className="w-ar" lang="ar">{w.text}</span>
            {shown[w.id] ? (
              <><em>{w.transliteration}</em><small>{w.meaning}</small></>
            ) : (
              <button onClick={() => { setShown({ ...shown, [w.id]: true }); play(w); }}>Reveal</button>
            )}
            <button onClick={() => play(w)}>🔊</button>
          </div>
        ))}
      </div>
      {verses && <p><button className="primary" onClick={onOpenQuran}>Open Al-Fatihah in the Quran reader</button></p>}
    </>
  );
}
