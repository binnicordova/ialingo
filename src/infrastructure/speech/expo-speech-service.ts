import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

import type { SpeakOptions, SpeechService } from '@/application/ports';

import { engineLanguage, pickIosVoice, type VoiceInfo } from './voice-choice';

interface Utterance {
  settled: boolean;
  readonly options: SpeakOptions;
}

/**
 * Text-to-speech through the operating system's speech engine (expo-speech).
 * No audio is recorded, and nothing is sent anywhere by the app.
 *
 * The adapter, not the engine, decides when a text was interrupted: engines
 * report "stopped" late, twice or not at all, and a chain of utterances
 * (an instruction and then its word, a word spelled letter by letter) must
 * stop the moment the child taps something else.
 */
export function createExpoSpeechService(os: string = Platform.OS): SpeechService {
  const playing = new Set<Utterance>();
  const voices = createVoiceCache(os);

  const interrupt = () => {
    const cut = [...playing];
    playing.clear();
    for (const utterance of cut) {
      utterance.settled = true;
      utterance.options.onStopped?.();
    }
  };

  return {
    speak(text, options) {
      if (!options.queue) {
        interrupt();
        // Stop whatever is playing so taps feel instant instead of queueing.
        void Speech.stop();
      }
      const utterance: Utterance = { settled: false, options };
      playing.add(utterance);
      const finish = () => {
        if (utterance.settled) return;
        utterance.settled = true;
        playing.delete(utterance);
        options.onDone?.();
      };
      try {
        const voice = voices.pick(options.language);
        Speech.speak(text, {
          language: engineLanguage(options.language, os),
          ...(voice ? { voice } : null),
          pitch: options.pitch ?? 1,
          rate: options.rate ?? 1,
          onDone: finish,
          onError: finish,
        });
      } catch {
        finish();
      }
    },
    stop() {
      interrupt();
      void Speech.stop();
    },
  };
}

/**
 * iOS: the best installed voice per language (an enhanced or premium voice
 * when the device has one, never a novelty voice). Other platforms keep the
 * engine's default voice for the language: Android may list voices that are
 * not downloaded or that need the network, and the web matches voices loosely.
 */
function createVoiceCache(os: string) {
  let list: readonly VoiceInfo[] | null = null;
  const chosen = new Map<string, string | null>();
  if (os === 'ios') {
    Speech.getAvailableVoicesAsync()
      .then((voices) => {
        if (voices.length > 0) list = voices;
      })
      .catch(() => undefined);
  }
  return {
    pick(tag: string): string | null {
      if (!list) return null;
      if (!chosen.has(tag)) chosen.set(tag, pickIosVoice(list, tag));
      return chosen.get(tag) ?? null;
    },
  };
}
