// Android's built-in speech recogniser (Google), used as the default checker:
// no download needed and works offline on most phones once Arabic is installed.
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { Capacitor } from '@capacitor/core';

export const phoneSpeechSupported = () => Capacitor.isNativePlatform();

export async function phoneSpeechReady() {
  const { available } = await SpeechRecognition.available();
  if (!available) throw new Error('This phone has no speech recognition service. Install or update the "Google" app, or switch the checker to "Quran model" in Settings.');
  let perm = await SpeechRecognition.checkPermissions();
  if (perm.speechRecognition !== 'granted') perm = await SpeechRecognition.requestPermissions();
  if (perm.speechRecognition !== 'granted') throw new Error('Microphone permission was denied. Allow it in Android Settings → Apps → Quran Learning → Permissions.');
}

// Listens continuously (restarting after pauses) until stop() is called.
export async function startPhoneListening(onText) {
  const segments = [];
  let current = '';
  let active = true;
  const text = () => [...segments, current].filter(Boolean).join(' ');

  const partial = await SpeechRecognition.addListener('partialResults', (d) => {
    if (d.matches?.length) { current = d.matches[0]; onText(text()); }
  });
  const begin = () => SpeechRecognition.start({ language: 'ar-SA', maxResults: 1, partialResults: true, popup: false }).catch(() => {});
  const state = await SpeechRecognition.addListener('listeningState', (d) => {
    if (d.status === 'stopped' && active) {
      // The recogniser stops after a pause: keep what it heard and listen again.
      setTimeout(() => {
        if (!active) return;
        if (current) { segments.push(current); current = ''; }
        begin();
      }, 700);
    }
  });
  await begin();

  return {
    async stop() {
      active = false;
      await SpeechRecognition.stop().catch(() => {});
      await new Promise((r) => setTimeout(r, 900)); // final result arrives just after stopping
      partial.remove(); state.remove();
      return text();
    },
    cancel() {
      active = false;
      SpeechRecognition.stop().catch(() => {});
      partial.remove(); state.remove();
    },
  };
}
