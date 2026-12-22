import { useEffect, useRef } from 'react';

import type { Character } from '@/domain/characters/character';

import { translate, type StringKey } from '../i18n/strings';
import { useSpeak } from './use-speak';

/**
 * Speaks an exercise's instruction in English, in the guide's voice (only
 * the first time that kind appears in a lesson), then plays its English
 * prompt. Runs once per exercise id; the latest props are read through a ref
 * so a re-render never repeats the audio. A tap during the instruction cuts
 * it off and the prompt does not follow (the child already chose).
 */
export function useExerciseIntro(
  id: string,
  introduce: boolean,
  instruction: StringKey,
  guide: Character | undefined,
  prompt?: () => void,
  delayMs = 280,
) {
  const { characterEnglish } = useSpeak();
  const latest = useRef({ introduce, instruction, guide, prompt });
  useEffect(() => {
    latest.current = { introduce, instruction, guide, prompt };
  });
  useEffect(() => {
    const timer = setTimeout(() => {
      const l = latest.current;
      if (l.introduce) characterEnglish(translate('en', l.instruction), l.guide, l.prompt);
      else l.prompt?.();
    }, delayMs);
    return () => clearTimeout(timer);
  }, [id, characterEnglish, delayMs]);
}
