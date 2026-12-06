// Speaks Arabic letters and practice syllables with the phone's Arabic voice.
// (Quran words and verses always use real recitation audio, never this.)
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { Capacitor } from '@capacitor/core';

export async function speakArabic(text, rate = 0.6) {
  try {
    if (Capacitor.isNativePlatform()) {
      await TextToSpeech.stop().catch(() => {});
      await TextToSpeech.speak({ text, lang: 'ar-SA', rate, pitch: 1, volume: 1 });
      return true;
    }
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ar-SA';
      u.rate = rate;
      speechSynthesis.speak(u);
      return true;
    }
  } catch { /* no Arabic voice */ }
  return false;
}

export async function arabicVoiceAvailable() {
  try {
    if (Capacitor.isNativePlatform()) {
      const { supported } = await TextToSpeech.isLanguageSupported({ lang: 'ar-SA' });
      return supported;
    }
    return 'speechSynthesis' in window;
  } catch { return false; }
}

export function installArabicVoice() {
  if (Capacitor.isNativePlatform()) TextToSpeech.openInstall().catch(() => {});
}

export async function speakFeedback(text) {
  try {
    if (Capacitor.isNativePlatform()) {
      await TextToSpeech.speak({ text, lang: 'en-US', rate: 1 });
    } else if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      speechSynthesis.speak(new SpeechSynthesisUtterance(text));
    }
  } catch { /* feedback voice is optional */ }
}
