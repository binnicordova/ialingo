import { NARRATION_TUNING, spellingSteps, spokenLetter, stepFallbackMs } from '@/domain/learning/narration';

describe('narration', () => {
  it('says a letter by its capital (its English name) and nothing else', () => {
    expect(spokenLetter('a')).toBe('A');
    expect(spokenLetter('Z')).toBe('Z');
    expect(spokenLetter(' ')).toBeNull();
    expect(spokenLetter("'")).toBeNull();
    expect(spokenLetter('ñ')).toBeNull();
  });

  it('spells a word letter by letter, then says the whole word', () => {
    expect(spellingSteps('cat')).toEqual([
      { text: 'C', index: 0 },
      { text: 'A', index: 1 },
      { text: 'T', index: 2 },
      { text: 'cat', index: null },
    ]);
    // Non-letters are skipped but positions stay those of the word.
    expect(spellingSteps('t-rex').map((s) => s.index)).toEqual([0, 2, 3, 4, null]);
    expect(spellingSteps('')).toEqual([]);
  });

  it('waits longer for longer text and slower speech', () => {
    expect(stepFallbackMs('C', 1)).toBe(NARRATION_TUNING.fallbackBaseMs + NARRATION_TUNING.fallbackPerCharMs);
    expect(stepFallbackMs('C', 0.5)).toBeGreaterThan(stepFallbackMs('C', 1));
    expect(stepFallbackMs('elephant', 1)).toBeGreaterThan(stepFallbackMs('C', 1));
    expect(stepFallbackMs('C', 0)).toBe(stepFallbackMs('C', 1));
  });
});
