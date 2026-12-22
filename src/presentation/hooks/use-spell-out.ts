import { useAtomValue, useSetAtom } from 'jotai';
import { useCallback, useEffect, useRef, useState } from 'react';

import { NARRATION_TUNING, spellingSteps, stepFallbackMs } from '@/domain/learning/narration';
import { SLOW_REPLAY_RATE, speakAtom, VOICE_SPEED_FACTOR } from '@/state/actions';
import { settingsAtom } from '@/state/selectors';

/** What is being spelled right now: a letter's position, the whole word, or nothing. */
export type Spelling = { readonly index: number } | 'word' | null;

/**
 * The 🐢 replay of a spelling exercise: says the word letter by letter
 * ("C… A… T…") and then the whole word, slowly, and reports which letter is
 * being said so the view can light it up. Any other speech (a tap on a
 * letter, the speaker) cuts it off, and so does leaving the screen.
 */
export function useSpellOut() {
  const speak = useSetAtom(speakAtom);
  const settings = useAtomValue(settingsAtom);
  const [spelling, setSpelling] = useState<Spelling>(null);
  const generation = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    for (const timer of timers.current) clearTimeout(timer);
    timers.current = [];
  };

  const cancel = useCallback(() => {
    generation.current += 1;
    clearTimers();
    setSpelling(null);
  }, []);

  const spell = useCallback(
    (word: string) => {
      cancel();
      const gen = generation.current;
      const steps = spellingSteps(word);
      const rate = VOICE_SPEED_FACTOR[settings.voiceSpeed] * SLOW_REPLAY_RATE;
      const run = (i: number) => {
        if (gen !== generation.current) return;
        const step = steps[i];
        if (!step) {
          setSpelling(null);
          return;
        }
        setSpelling(step.index === null ? 'word' : { index: step.index });
        let moved = false;
        const next = () => {
          if (moved || gen !== generation.current) return;
          moved = true;
          const gap = steps[i + 1]?.index === null ? NARRATION_TUNING.wordGapMs : NARRATION_TUNING.letterGapMs;
          timers.current.push(setTimeout(() => run(i + 1), gap));
        };
        speak({
          text: step.text,
          language: 'target',
          slow: true,
          onDone: next,
          // Interrupted by another tap: stop spelling (unless we already moved on).
          onStopped: () => {
            if (!moved && gen === generation.current) cancel();
          },
        });
        timers.current.push(setTimeout(next, stepFallbackMs(step.text, rate)));
      };
      run(0);
    },
    [cancel, settings.voiceSpeed, speak],
  );

  useEffect(
    () => () => {
      generation.current += 1;
      clearTimers();
    },
    [],
  );

  return { spell, spelling, cancel };
}
