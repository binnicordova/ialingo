/**
 * Narrated play (ADR 0011): every tap in an exercise is answered in English
 * (the picture's word, the word on a tile, the name of a letter), and the
 * slow 🐢 replay of a spelling exercise spells the word letter by letter.
 * Pure rules and timing; the presentation layer plays them.
 */
export const NARRATION_TUNING = {
  /** Pause between two spelled letters, so each one is heard on its own. */
  letterGapMs: 160,
  /** Pause after the last letter, before the whole word is said. */
  wordGapMs: 380,
  /**
   * Safety net if the speech engine never reports the end of a step:
   * (base + per character) ÷ rate. Letters are short, so it rarely fires.
   */
  fallbackBaseMs: 1100,
  fallbackPerCharMs: 120,
} as const;

/**
 * How a letter is spoken: its capital, which text-to-speech engines read as
 * the letter's English name ("A" → "ay", "E" → "ee", "I" → "eye"), the part
 * a Spanish, Portuguese or French speaker most needs to learn. A lowercase
 * "a" alone is read as the article ("uh"). Null for anything but a–z.
 */
export function spokenLetter(letter: string): string | null {
  const ch = letter.trim();
  return /^[a-z]$/i.test(ch) ? ch.toUpperCase() : null;
}

export interface SpellStep {
  readonly text: string;
  /** Position of the letter in the word, or null for the whole word at the end. */
  readonly index: number | null;
}

/** "cat" → C, A, T, then "cat". Non-letters are skipped but keep their position. */
export function spellingSteps(word: string): readonly SpellStep[] {
  const steps: SpellStep[] = [];
  [...word].forEach((ch, index) => {
    const text = spokenLetter(ch);
    if (text) steps.push({ text, index });
  });
  if (word.trim()) steps.push({ text: word, index: null });
  return steps;
}

/** How long to wait for a step before moving on anyway. */
export function stepFallbackMs(text: string, rate: number): number {
  const safeRate = rate > 0 ? rate : 1;
  return Math.round((NARRATION_TUNING.fallbackBaseMs + NARRATION_TUNING.fallbackPerCharMs * text.length) / safeRate);
}
