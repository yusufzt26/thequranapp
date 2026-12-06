import { useEffect, useRef, useState } from 'react';
import { startRecording } from '../lib/recorder';
import { transcribe, preloadAsr, onAsrStatus } from '../lib/asr';
import { compareRecitation } from '../lib/compare';
import { MASTERED } from '../lib/store';

export default function RecitationCheck({ verse, onResult, onClose, onPlayCorrect }) {
  const [state, setState] = useState('idle'); // idle | recording | working | done | error
  const [modelMsg, setModelMsg] = useState('');
  const [result, setResult] = useState(null);
  const [heard, setHeard] = useState('');
  const [myAudio, setMyAudio] = useState(null);
  const [err, setErr] = useState('');
  const rec = useRef(null);

  useEffect(() => {
    preloadAsr();
    const off = onAsrStatus((m) => {
      if (m.type === 'progress' && m.progress != null) setModelMsg(`Downloading speech model (first time only)… ${Math.round(m.progress)}%`);
      if (m.type === 'ready') setModelMsg('');
      if (m.type === 'error' && !m.id) setModelMsg('Speech model failed to load: ' + m.message);
    });
    return () => { off(); rec.current?.cancel(); };
  }, []);

  const start = async () => {
    setErr(''); setResult(null); setHeard('');
    try {
      rec.current = await startRecording();
      setState('recording');
    } catch {
      setErr('Microphone permission is needed to check your recitation.');
      setState('error');
    }
  };

  const stop = async () => {
    setState('working');
    try {
      const { audio, url } = await rec.current.stop();
      setMyAudio(url);
      const text = await transcribe(audio);
      setHeard(text);
      const r = compareRecitation(verse.words.map((w) => w.plain), text);
      setResult(r);
      onResult(r);
      setState('done');
    } catch (e) {
      setErr(e.message || 'Something went wrong.');
      setState('error');
    }
  };

  const wrong = result?.words.filter((w) => w.status !== 'correct') || [];

  return (
    <div className="check">
      <p className="muted small">
        Recite this verse clearly, then press Stop. Checking runs on your device; your voice is not uploaded.
      </p>
      {modelMsg && <p className="muted small">{modelMsg}</p>}
      <div className="actions">
        {state !== 'recording' ? (
          <button className="primary" onClick={start} disabled={state === 'working'}>
            {state === 'working' ? 'Checking…' : state === 'done' ? '🎙 Try again' : '🎙 Start reciting'}
          </button>
        ) : (
          <button className="danger" onClick={stop}>■ Stop</button>
        )}
        {myAudio && state !== 'recording' && <audio controls src={myAudio} className="mine" />}
        <button onClick={onClose}>Close</button>
      </div>
      {state === 'recording' && <p className="rec-dot">● Recording…</p>}
      {err && <p className="error">{err}</p>}
      {result && (
        <div className="result">
          <p className={`score ${result.score >= MASTERED ? 'good' : ''}`}>
            {result.score >= MASTERED ? 'Excellent! ' : ''}Score: {result.score}%
          </p>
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
