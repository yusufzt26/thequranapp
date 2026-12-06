// Runs a Quran-tuned Whisper model fully on the learner's device.
// Model: Tarteel's whisper-tiny-ar-quran (Apache-2.0), ONNX export for the browser.
import { pipeline, env } from '@huggingface/transformers';

env.allowLocalModels = false;
// Android WebView has no SharedArrayBuffer: run the WASM backend single-threaded.
if (env.backends?.onnx?.wasm) env.backends.onnx.wasm.numThreads = 1;
const MODEL = 'omartariq612/whisper-tiny-ar-quran-onnx';
let asrPromise = null;

function load() {
  if (!asrPromise) {
    asrPromise = pipeline('automatic-speech-recognition', MODEL, {
      dtype: 'q8',
      progress_callback: (p) => {
        if (p.status === 'progress') self.postMessage({ type: 'progress', file: p.file, progress: p.progress });
      },
    });
    asrPromise.catch(() => { asrPromise = null; });
  }
  return asrPromise;
}

self.onmessage = async (e) => {
  const { type, audio, id } = e.data;
  try {
    if (type === 'load') {
      await load();
      self.postMessage({ type: 'ready' });
    } else if (type === 'transcribe') {
      const asr = await load();
      self.postMessage({ type: 'ready' });
      const out = await asr(audio, { chunk_length_s: 30, stride_length_s: 5 });
      self.postMessage({ type: 'result', id, text: out.text });
    }
  } catch (err) {
    self.postMessage({ type: 'error', id, message: String(err?.message || err) });
  }
};
