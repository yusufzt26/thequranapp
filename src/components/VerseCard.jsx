import { useEffect, useRef, useState } from 'react';
import { verseAudioUrl, tajweedSegments, TAJWEED_RULES } from '../lib/quranApi';
import RecitationCheck from './RecitationCheck';

let wordAudio = null;
function playWord(url) {
  if (!url) return;
  if (wordAudio) wordAudio.pause();
  wordAudio = new Audio(url);
  wordAudio.play().catch(() => {});
}

export default function VerseCard({ verse, settings, playing, onPlay, onEnded, mastered, onScore }) {
  const audioRef = useRef(null);
  const [repeat, setRepeat] = useState(1);
  const [plays, setPlays] = useState(0);
  const [showMeaning, setShowMeaning] = useState(false);
  const [showTranslit, setShowTranslit] = useState(false);
  const [activeWord, setActiveWord] = useState(null);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.playbackRate = settings.speed;
      a.currentTime = 0;
      setPlays(0);
      a.play().catch(() => {});
    } else {
      a.pause();
    }
  }, [playing, settings.speed]);

  const handleEnded = () => {
    const n = plays + 1;
    if (n < repeat) {
      setPlays(n);
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    } else {
      onEnded();
    }
  };

  const meaning = settings.showTranslation || showMeaning;
  const translit = settings.showTransliteration || showTranslit;
  const statusOf = (i) => result?.words?.[i]?.status;

  return (
    <article className={`verse ${playing ? 'playing' : ''} ${mastered ? 'mastered' : ''}`}>
      <div className="verse-side">
        <span className="vnum">{verse.key}</span>
        {mastered && <span className="badge" title="You recited this verse correctly">✓</span>}
      </div>

      {settings.tajweed ? (
        <p className="arabic tajweed" lang="ar" dir="rtl">
          {tajweedSegments(verse.tajweed).map((s, i) => (
            <span key={i} style={s.rule && TAJWEED_RULES[s.rule] ? { color: TAJWEED_RULES[s.rule].color } : undefined}
              title={s.rule ? TAJWEED_RULES[s.rule]?.label : undefined}>{s.text}</span>
          ))}
        </p>
      ) : (
        <div className="arabic words" lang="ar" dir="rtl">
          {verse.words.map((w, i) => (
            <button key={w.position}
              className={`word ${activeWord === i ? 'active' : ''} ${statusOf(i) || ''}`}
              onClick={() => { setActiveWord(activeWord === i ? null : i); playWord(w.audio); }}>
              <span className="w-ar">{w.text}</span>
              {settings.wordByWord && (
                <span className="w-sub" dir="ltr">
                  <em>{w.transliteration}</em>
                  <small>{w.meaning}</small>
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {activeWord != null && !settings.tajweed && verse.words[activeWord] && (
        <div className="word-pop">
          <span className="w-ar" lang="ar">{verse.words[activeWord].text}</span>
          <span><b>Read as:</b> {verse.words[activeWord].transliteration}</span>
          <span><b>Meaning:</b> {verse.words[activeWord].meaning}</span>
          <button onClick={() => playWord(verse.words[activeWord].audio)}>🔊 Hear word</button>
        </div>
      )}

      {translit && <p className="translit">{verse.words.map((w) => w.transliteration).join(' ')}</p>}
      {meaning && <p className="translation">{verse.translation}</p>}

      <div className="actions">
        <button className={playing ? 'on' : ''} onClick={onPlay}>{playing ? '❚❚ Pause' : '▶ Listen'}</button>
        <label className="repeat">Repeat
          <select value={repeat} onChange={(e) => setRepeat(Number(e.target.value))}>
            {[1, 2, 3, 5, 10].map((n) => <option key={n} value={n}>{n}×</option>)}
          </select>
        </label>
        {!settings.showTranslation && <button onClick={() => setShowMeaning(!showMeaning)}>{showMeaning ? 'Hide' : 'Show'} meaning</button>}
        {!settings.showTransliteration && <button onClick={() => setShowTranslit(!showTranslit)}>{showTranslit ? 'Hide' : 'How to read'}</button>}
        <button className="primary" onClick={() => setChecking(!checking)}>🎙 Check my recitation</button>
      </div>

      {checking && (
        <RecitationCheck
          verse={verse}
          engine={settings.checker}
          onResult={(r) => { setResult(r); onScore(r.score); }}
          onClose={() => { setChecking(false); setResult(null); }}
          onPlayCorrect={(i) => playWord(verse.words[i]?.audio)}
        />
      )}

      <audio ref={audioRef} src={verseAudioUrl(settings.reciter, verse.key)} preload="none" onEnded={handleEnded} />
    </article>
  );
}
