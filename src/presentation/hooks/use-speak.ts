import { useSetAtom } from 'jotai';
import { useCallback } from 'react';

import type { Character } from '@/domain/characters/character';
import { speakAtom, stopSpeechAtom } from '@/state/actions';

/**
 * Speech helpers bound to the parent's voice-speed setting. English is the
 * app's voice (ADR 0011); the child's own language is only spoken when the
 * child taps a helper line.
 */
export function useSpeak() {
  const speak = useSetAtom(speakAtom);
  const stop = useSetAtom(stopSpeechAtom);

  /**
   * English word or sentence (the language being learned). Interrupts what is
   * playing. `onDone` runs when it was spoken to the end, `onStopped` when it
   * was cut off: UI state such as a lit word needs both.
   */
  const english = useCallback(
    (text: string, onDone?: () => void, onStopped?: () => void) =>
      speak({ text, language: 'target', onDone, onStopped }),
    [speak],
  );

  /** The same, slowly (the turtle button). */
  const englishSlow = useCallback(
    (text: string, onDone?: () => void) => speak({ text, language: 'target', slow: true, onDone }),
    [speak],
  );

  /** English after whatever is speaking now: the right answer after a narrated tap. */
  const englishAfter = useCallback(
    (text: string) => speak({ text, language: 'target', queue: true }),
    [speak],
  );

  /** Text in the child's own language, in a guide's voice (tap-to-hear helpers only). */
  const native = useCallback(
    (text: string, character?: Character, onDone?: () => void, onStopped?: () => void) =>
      speak({ text, language: 'native', voice: character?.voice, onDone, onStopped }),
    [speak],
  );

  /** English line in a guide's voice (instructions, greetings, cheers). */
  const characterEnglish = useCallback(
    (text: string, character?: Character, onDone?: () => void, onStopped?: () => void) =>
      speak({ text, language: 'target', voice: character?.voice, onDone, onStopped }),
    [speak],
  );

  /** A guide's English line after whatever is speaking now (a cheer after a narrated tap). */
  const characterEnglishAfter = useCallback(
    (text: string, character?: Character) =>
      speak({ text, language: 'target', voice: character?.voice, queue: true }),
    [speak],
  );

  return { english, englishSlow, englishAfter, native, characterEnglish, characterEnglishAfter, say: speak, stop };
}
