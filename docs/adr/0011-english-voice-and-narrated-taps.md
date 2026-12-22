# ADR 0011: An English voice, and every tap narrated

- **Status:** Accepted
- **Date:** 2026-12-21

## Context

Two problems with how the app sounded:

1. **English words were read by a Spanish voice on Android.** expo-speech 58 builds the Android locale with `Locale.Builder().setLanguage(tag)`. A region tag such as `en-US` is not a valid language subtag, so it throws `IllformedLocaleException` and the engine falls back to the device's default locale. On a phone set to Spanish, Portuguese or French, every English word, sentence, cheer and song was read with that language's voice and accent. iOS and the web accept the full tag, so the bug was invisible there.
2. **Most of what a child heard was not English, and most taps were silent.** Instructions, guide greetings, the jump offer and the second-try moment were spoken in the child's language (ADR 0007). Inside exercises, tapping a picture, a word tile or a letter made only a click: a child who cannot read yet had no way to find out what a tile said before committing to it, and the 🐢 replay in a spelling exercise only said the word slower.

## Decision

1. **The adapter speaks the language the engine understands.** On Android, `createExpoSpeechService` passes the bare subtag (`en`, `es`, `pt`, `fr`; `engineLanguage`) and lets the engine pick its installed voice. On iOS it keeps the full tag and, once `getAvailableVoicesAsync` has answered, uses the best installed voice for it (premium > enhanced > compact, same region first, never a novelty or Eloquence voice; `pickIosVoice`). Android voices are not chosen by name: the list can include voices that are not downloaded or that need the network.
2. **English is the app's voice.** Exercise instructions (`useExerciseIntro`), guide greetings (world page, Friends), the jump offer and the second-try moment are spoken in English, in the guide's voice. Every exercise shows the English instruction big (tap it to hear it again) with the child's language under it as a small 💬 helper; **tapping the helper is the one place the child's language is spoken**. The language picker's "¡Hola!" is the only other exception.
3. **Every tap is answered in English, according to the exercise:**
   - pictures and word tiles (listen, picture, lyric gap, match pairs, all four Play Park games) say their word;
   - sentence tiles say their word when placed and when sent back;
   - letters say their English name (spoken as a capital, which engines read as the letter: "A" → "ay");
   - true/false says "Yes!" or "No!";
   - learn cards, the speaking card and story pictures say their word or line, and any word of a story page says itself;
   - the 🐢 in a spelling exercise **spells** the word (C… A… T…, then "cat"), lighting each slot and the matching letter tile as it is said (`useSpellOut`, `NARRATION_TUNING`).
   A picture whose name is the answer (picture → word, true/false) only speaks once the exercise is answered.
4. **Interrupting and queueing are explicit in the port.** `SpeechService.speak` now cuts off whatever is playing unless `queue` is set, and calls exactly one of `onDone` (spoken to the end) or `onStopped` (cut off). The adapter, not the engine, decides this, because engines report "stopped" late, twice or not at all. Feedback is queued after the narrated tap ("cat", then "Great job!" or the right answer), and a chain such as instruction → prompt or a spelled word stops the moment the child taps something else.

## Consequences

- No native change: the update ships over the air (ADR 0010); the runtime fingerprint is unchanged.
- `onDone` no longer fires when speech is cut off. Callers that reset UI state (a talking avatar, a lit word) pass the same callback as `onStopped`.
- The store descriptions (en, es, pt, fr) no longer say "every instruction is spoken in their language".
- Children who need their language for an instruction must tap the helper. Watch whether younger children find it; if not, a parent setting to also speak it once per lesson is the next step.
