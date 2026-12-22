This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## iaLingo project rules

- **Layering (DDD):** `src/domain` is pure TypeScript (no React/Expo/Jotai imports). `src/application` holds pure commands `(state, input, ctx) => { state, events }` and ports. `src/state` is Jotai (atoms + action atoms). `src/presentation` is UI. `src/infrastructure` holds content data and Expo adapters. `src/app` routes stay thin. See `docs/ARCHITECTURE.md`.
- **State:** never mutate `GameState`; change it only through an application command wrapped in an action atom (`src/state/actions.ts`). Add new persisted fields to `createInitialGameState` and validate them in `restoreGameState`.
- **Data-driven gameplay:** tuning numbers are named constants documented in `design/tuning.md`; content (worlds, pets, characters) lives in `src/infrastructure/content`.
- **Privacy:** no network calls, analytics, ads, accounts or free-text input for children. The microphone is tap-to-use only: speech recognition runs on the device, and voice postcards exist only with parent opt-in. Read `docs/PRIVACY.md` before adding any feature that touches data.
- **Builds:** the app runs in a development build (full features) and in Expo Go (speaking falls back to self-check). Native modules outside Expo Go must be probed with `requireOptionalNativeModule` and degrade gracefully (see `docs/adr/0003-on-device-speech-recognition.md`). 3D uses three.js on `expo-gl` (ADR 0001).
- **Kids Category:** anything that links out, shares, or stores the child's voice (voice postcards) must sit behind the parental gate (`ParentGateModal` or the parent area). Speaking practice asks for the microphone directly: a child-friendly explainer, then the OS dialog, because speech stays on the device and nothing is stored (ADR 0003, amended 2026-11-07). "Not now" or a refusal falls back to "I said it"; a child is never stuck.
- **Healthy loops:** no streak penalties, no random rewards, no pressure timers. Game rewards go through the capped `settleMiniGame`; quests expire silently (ADR 0005). There is always a daily limit (no "no limit"); extra time opens the share sheet first but never requires a share (ADR 0012).
- **Voice:** English is the app's voice and every tap in an exercise or game is narrated in English; the child's language is spoken only from the tap-to-hear instruction helper. Feedback after a narrated tap is queued (`queue: true`), and `onDone` fires only when speech ends on its own (ADR 0011).
- **Languages:** the UI and all content exist in es, pt, fr and en. Every content row carries every language (`[en, emoji, es, pt, fr]`), and `LocalizedText` requires every locale, so a missing translation does not compile (ADR 0007).
- **Accessibility props:** on `Pressable` use `disabled` for disabled state and `aria-*` props for selected/checked; `accessibilityState` is ignored on web.
- **Store copy:** `store/` holds the listings; `tests/unit/content/store-metadata.test.ts` fails if a store limit is exceeded or a promised number (worlds, words, songs, pets…) no longer matches the content. Update both together.
- **Done means:** `npm run verify` passes (typecheck + lint + tests), and player-visible changes are observed in the running app (`node scripts/qa-walkthrough.cjs` saves screenshots to `production/qa/evidence/`).
