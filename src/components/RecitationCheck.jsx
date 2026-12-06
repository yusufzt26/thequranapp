import { useEffect, useRef, useState } from 'react';
import { startRecording } from '../lib/recorder';
import { transcribe, preloadAsr, onAsrStatus } from '../lib/asr';
import { phoneSpeechSupported, phoneSpeechReady, startPhoneListening } from '../lib/phoneSpeech';
import { compareRecitation, rating } from '../lib/compare';
import { speakFeedback } from '../lib/speak';
import { MASTERED } from '../lib/store';

export default function RecitationCheck({ verse, engine, onResult, onClose, onPlayCorrect }) {
  const usePhone = engine === 'phone' && phoneSpeechSupported();
  const [state, setState] = useState('idle'); // idle | recording | working | done | error
  const [modelState, setModelState] = useState(usePhone ? 'ready' : 'loading');
  const [modelMsg, setModelMsg] = useState('');
  const [result, setResult] = useState(null);
  const [heard, setHeard] = useState('');
  const [live, setLive] = useState('');
  const [level, setLevel] = useState(0);
  const [secs, setSecs] = useState(0);
  const [myAudio, setMyAudio] = useState(null);
  const [err, setErr] = useState('');
  const rec = useRef(null);
  const timer = useRef(null);

  useEffect(() => {
    if (usePhone) return undefined;
    preloadAsr();
    const off = onAsrStatus((m) => {
      if (m.type === 'progress' && m.progress != null) setModelMsg(`Downloading the Quran speech model (first time only, ~40 MB)… ${Math.round(m.progress)}%`);
      if (m.type === 'ready') { setModelState('ready'); setModelMsg(''); }
      if (m.type === 'error' && !m.id) { setModelState('error'); setModelMsg('The Quran speech model could not load: ' + m.message + '. Check your internet, or switch the checker to "Phone speech recognition" in Settings.'); }
    });
    return () => off();
  }, [usePhone]);

  useEffect(() => () => { rec.current?.cancel(); clearInterval(timer.current); }, []);

  const finish = (text) => {
    setHeard(text);
    const r = compareRecitation(verse.words.map((w) => w.plain), text);
    r.rating = rating(r.score, r.words.filter((w) => w.status !== 'correct').length);
    if (!text.trim()) r.rating = { marks: 1, title: 'I could not hear you.', say: 'I could not hear you. Please recite a bit louder.' };
    setResult(r);
    onResult(r);
    setState('done');
    speakFeedback(r.rating.say);
  };

  const start = async () => {
    setErr(''); setResult(null); setHeard(''); setLive(''); setMyAudio(null); setSecs(0);
    try {
      if (usePhone) {
        await phoneSpeechReady();
        rec.current = await startPhoneListening(setLive);
      } else {
        rec.current = await startRecording(setLevel);
      }
      setState('recording');
      const t0 = Date.now();
      timer.current = setInterval(() => setSecs(Math.round((Date.now() - t0) / 1000)), 500);
    } catch (e) {
      const denied = e?.name === 'NotAllowedError' || /denied|permission/i.test(e?.message || '');
      setErr(denied
        ? 'Microphone permission is needed. Allow it in Android Settings → Apps → Quran Learning → Permissions, then try again.'
        : 'Could not start the microphone: ' + (e?.message || e));
      setState('error');
    }
  };

  const stop = async () => {
    clearInterval(timer.current);
    setState('working');
    setLevel(0);
    try {
      if (usePhone) {
        const text = await rec.current.stop();
        finish(text);
      } else {
        const { audio, url, seconds } = await rec.current.stop();
        setMyAudio(url);
        if (seconds < 0.7) throw new Error('The recording was too short. Press Start, recite the whole verse, then press Stop.');
        const text = await transcribe(audio);
        finish(text);
      }
    } catch (e) {
      setErr(e.message || 'Something went wrong.');
      setState('error');
    }
  };

  const wrong = result?.words.filter((w) => w.status !== 'correct') || [];
  const notReady = !usePhone && modelState !== 'ready';

  return (
    <div className="check">
      <p className="muted small">
        Press Start, recite the whole verse clearly, then press Stop.
        {usePhone ? ' Uses your phone\'s speech recognition (Arabic).' : ' Uses the Quran speech model on your phone; your voice is not uploaded.'}
      </p>
      {modelMsg && <p className={modelState === 'error' ? 'error small' : 'muted small'}>{modelMsg}</p>}
      <div className="actions">
        {state !== 'recording' ? (
          <button className="primary" onClick={start} disabled={state === 'working' || notReady}>
            {notReady ? 'Loading speech model…' : state === 'working' ? 'Checking…' : state === 'done' ? '🎙 Try again' : '🎙 Start reciting'}
          </button>
        ) : (
          <button className="danger" onClick={stop}>■ Stop and check</button>
        )}
        {myAudio && state !== 'recording' && <audio controls src={myAudio} className="mine" />}
        <button onClick={onClose}>Close</button>
      </div>
      {state === 'recording' && (
        <div className="recording">
          <span className="rec-dot">● Listening {secs}s</span>
          {!usePhone && <span className="meter"><i style={{ width: `${Math.round(level * 100)}%` }} /></span>}
          {usePhone && <p className="live" lang="ar" dir="rtl">{live || '…'}</p>}
        </div>
      )}
      {state === 'working' && !usePhone && <p className="muted small">Checking your recitation… this can take a few seconds on a phone.</p>}
      {err && <p className="error">{err}</p>}
      {result && (
        <div className="result">
          <div className={`verdict m${result.rating.marks}`}>
            <div className="stars" aria-label={`${result.rating.marks} out of 5`}>
              {[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= result.rating.marks ? 'on' : ''}>★</span>)}
            </div>
            <strong>{result.rating.marks} / 5</strong>
            <p>{result.rating.title}</p>
            <small>{result.score}% of words matched{result.score >= MASTERED ? ' · verse mastered ✓' : ''}</small>
          </div>
          {!heard.trim() && <p className="error small">Nothing was recognised. Hold the phone closer, recite a bit louder, and make sure the microphone is allowed.</p>}
          <p className="small">
            <span className="key correct">correct</span> <span className="key close">almost</span>{' '}
            <span className="key wrong">wrong</span> <span className="key missed">missed</span> are marked on the words above.
          </p>
          {wrong.length > 0 && (
            <ul className="fixes">
              {wrong.map((w) => (
                <li key={w.index}>
                  <span lang="ar" className="w-ar">{verse.words[w.index].text}</span>{' '}
                  ({verse.words[w.index].transliteration}): {w.status === 'missed' ? 'not heard' : w.status === 'close' ? 'almost right' : 'sounded different'}
                  {' '}<button onClick={() => onPlayCorrect(w.index)}>🔊 Correct way</button>
                </li>
              ))}
            </ul>
          )}
          {result.extra.length > 0 && <p className="small">Extra words heard: <span lang="ar">{result.extra.join(' ')}</span></p>}
          <details className="small"><summary>What the app heard</summary><p lang="ar" dir="rtl">{heard || '(nothing)'}</p></details>
          <p className="muted small">This checks words, not fine tajweed rules like exact madd length. Ask a teacher to confirm tajweed.</p>
        </div>
      )}
    </div>
  );
}
