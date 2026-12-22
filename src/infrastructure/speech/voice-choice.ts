/**
 * Picking the operating system's text-to-speech voice. Pure functions, so the
 * platform quirks they work around are covered by unit tests.
 */

/** The fields of an expo-speech `Voice` that the choice needs. */
export interface VoiceInfo {
  readonly identifier: string;
  readonly language: string;
  readonly quality: string;
}

/**
 * The language tag to hand to expo-speech on each platform.
 *
 * Android: expo-speech builds the locale with `Locale.Builder().setLanguage(tag)`,
 * which throws on a region tag such as `en-US` and then falls back to the
 * device's default language. On a Spanish phone that read every English word
 * with the Spanish voice. The bare language subtag (`en`) selects the engine's
 * English voice. iOS and the web understand the full tag.
 */
export function engineLanguage(tag: string, os: string): string {
  if (os !== 'android') return tag;
  return tag.split(/[-_]/)[0]?.toLowerCase() || tag;
}

/**
 * iOS voices that are not a plain reading voice: the novelty voices (Bells,
 * Bubbles, Zarvox…) and the robotic Eloquence voices (Eddy, Grandma, Reed…).
 */
const UNSUITABLE_IOS_VOICE = /^com\.apple\.(speech\.synthesis\.voice\.|eloquence\.)/;

function normalizeTag(tag: string): string {
  return tag.replace('_', '-').toLowerCase();
}

/** Higher is better: premium > enhanced > the compact default. */
function qualityRank(voice: VoiceInfo): number {
  if (voice.identifier.includes('.premium.')) return 3;
  if (voice.identifier.includes('.enhanced.') || voice.quality === 'Enhanced') return 2;
  return 1;
}

/**
 * The best installed iOS voice for a language tag, or null to let the system
 * pick its default for the language. An exact region match (`en-US`) wins
 * over another region of the same language (`en-GB`), then quality decides.
 * iOS lists only voices that are installed, so the choice always speaks.
 */
export function pickIosVoice(voices: readonly VoiceInfo[], tag: string): string | null {
  const wanted = normalizeTag(tag);
  const language = wanted.split('-')[0] ?? wanted;
  let best: { id: string; score: number } | null = null;
  for (const voice of voices) {
    if (UNSUITABLE_IOS_VOICE.test(voice.identifier)) continue;
    const voiceTag = normalizeTag(voice.language);
    const regionScore = voiceTag === wanted ? 10 : voiceTag.split('-')[0] === language ? 0 : -1;
    if (regionScore < 0) continue;
    const score = regionScore + qualityRank(voice);
    if (!best || score > best.score) best = { id: voice.identifier, score };
  }
  return best?.id ?? null;
}
