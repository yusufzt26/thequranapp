let worker = null;
let nextId = 1;
const pending = new Map();
const listeners = new Set();

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL('../workers/asr.worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => {
      const msg = e.data;
      listeners.forEach((fn) => fn(msg));
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        msg.type === 'error' ? reject(new Error(msg.message)) : resolve(msg.text);
      }
    };
  }
  return worker;
}

export function onAsrStatus(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export function preloadAsr() { getWorker().postMessage({ type: 'load' }); }
export function transcribe(audio) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    getWorker().postMessage({ type: 'transcribe', audio, id });
  });
}
