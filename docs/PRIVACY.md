# Privacy by design

iaLingo is meant to be used by a child **without an adult in the learning loop**. The only adult touchpoints are optional: settings, the time limit (and extra time, which opens the share sheet first), the voice diary, profiles and certificates, all behind the parental gate. That makes privacy a product requirement, not a legal afterthought.

## What the app does not do

- **No accounts or login.** No email, phone number, name or birthday is ever asked for. Family profiles are identified by their pet.
- **No free text from children.** Pet names are presets. (Certificates have a blank line to write a name *by hand* after printing.)
- **One network call of its own: the app-update check (v1.4, ADR 0010).** In store builds, `expo-updates` asks EAS Update (`u.expo.dev`) on launch whether a newer JS bundle exists for this runtime and channel. The request carries the runtime version, platform, channel, current update id and a random per-install id (`EAS-Client-ID`, app-scoped, not an advertising or hardware id), and exposes the IP address. No game state, profile, audio or child input is sent. Launch never waits for it (`fallbackToCacheTimeout: 0`); a downloaded update applies on the next cold start, so a child is never interrupted mid-lesson. Under COPPA this falls under "support for the internal operations" of the app. It is not available in Expo Go or development builds.
- Otherwise no analytics SDK, crash reporter, remote config, ads, in-app purchases or social features. The only link out is the privacy policy, in the parent area behind the parental gate.
- **No profiling or emotion inference.** Adaptivity is a plain spaced-repetition schedule over words, computed on the device.

## The microphone (v1.1)

The microphone is used in exactly two places, only when the child taps a microphone or record button:

| Feature | What happens to audio | Default |
| --- | --- | --- |
| **Speaking practice** (dev or store build) | Recognized by the operating system's recognizer **on the device** (`requiresOnDeviceRecognition`). Only the text alternatives reach the app; they are scored and discarded. Nothing is recorded or saved. | On (on-device only). Parents can switch to "No microphone" (self-check). |
| Online recognition (fallback) | Only if the device cannot recognize offline **and** a parent enables "Allow online recognition". Audio is then processed by Apple or Google under their terms. | **Off** |
| **Voice diary** | A 5-second postcard, once a week, saved in the app's private documents folder (`documents/voice-diary/<profile>/`). Never uploaded. Parents can play it, share it themselves, or delete it. | **Off** (parent opt-in). Turning it off deletes every recording. |

In **Expo Go** there is no recognizer, so speaking exercises use self-check and the microphone is never opened.

For **speaking practice**, the app shows a short explainer ("Let me hear you!") and then the OS permission prompt; no grown-up gate (v1.4, ADR 0003 amendment), because speech is recognized on the device and nothing is stored. "Not now" or a refusal falls back to "I said it". The **first voice postcard** still requires the **parental gate** before the prompt, because postcards are saved. Permission texts (iOS `NSMicrophoneUsageDescription` and `NSSpeechRecognitionUsageDescription`) are written for parents.

**Android offline English (v1.2).** On Android the app checks, on the device, whether Google's on-device recognizer has English installed (`getSupportedLocales`). If it doesn't, on-device recognition is treated as unavailable (so audio is never sent online without consent), and the parent area offers "Download English (offline)", which asks Android to download the model (`androidTriggerOfflineModelDownload`). The download is done by the operating system; the app sends nothing.

## What is stored, and where

Per child profile, one JSON document in AsyncStorage (`ialingo.save.v1`, `ialingo.save.v1.p2`…), plus the profile index (`ialingo.profiles.v1`):

| Data | Example | Why |
| --- | --- | --- |
| Settings | UI language, voice speed, sounds, daily limit, speaking mode, voice diary on/off | Parent preferences |
| Progress | Lesson stars, per-word Leitner box and last review **day** | Learning and spaced repetition |
| Pets | Species, preset nickname, XP, happiness, accessory | Game state |
| Wallet, badges, daily gift day | Berries, badge ids | Game state |
| Screen time | Today's date and seconds played | Daily limit |
| Voice diary index | Day, file name and the English prompt for up to 12 postcards | So parents can find the recordings |
| Practice and play (v1.2) | Number of Word Gym sessions; today's quests and their progress, chests opened; Play Park counters (today's game berries and games, lifetime games) | Daily quests, the game-berry cap and badges |

Only calendar days are stored, never timestamps or locations. Voice diary retention: the first 2 postcards (the "before") and the 10 most recent are kept, and older ones in between are deleted automatically. **Delete all progress** or deleting a profile wipes that child's data and recordings.

Text-to-speech uses the operating system's voice engine. On iOS the app picks the best voice already installed for each language; on Android it uses the engine's default voice for the language (it never selects a network voice by name). On some Android devices the system TTS engine may use a network voice by default; that is a device setting outside the app.

## Permissions

- **Requested:** microphone (speaking practice, voice diary) and, on iOS, speech recognition.
- **Blocked** in `app.json`: fine and coarse location, external storage read/write.
- Sharing (certificates, postcards, and the app's store links before extra play time, ADR 0012) uses the system share sheet and only runs after the parental gate or in the parent area. The shared message about the app holds no data about the child, and the app sends nothing itself: the grown-up picks the destination in the system sheet.
- Store answers built from this page: `store/privacy-policy.md` (parent-facing, en/es/pt/fr), Apple App Privacy "Data Not Collected", and `store/google-play/data-safety.md`.

## Mapping to regulations (orientation, not legal advice)

| Regulation | Relevant requirement | How the design responds |
| --- | --- | --- |
| **US COPPA** (amended rule, compliance from Apr 22, 2026) | Verifiable parental consent before collecting children's personal information; separate consent for third-party disclosure (for example AI training); retention limits | No personal information is collected or disclosed by the app. Voice is processed on the device. The voice diary is opt-in, local and bounded. Online recognition needs explicit parent consent in the gated area |
| **EU GDPR Art. 8** and the **AI Act** | Parental consent for information-society services; transparency for AI in education; emotion recognition restricted | No data leaves the device. Speech scoring is a deterministic, explainable rule set, and there are no automated decisions about the child. No emotion inference |
| **Brazil LGPD Art. 14** | Children's data processed in their best interest, with parental consent | Local only. Diary and online recognition are opt-in by a parent |
| **Québec Law 25** (under 14) | Parental consent; privacy by default | Every optional data feature is off by default |
| **California SB 243** (companion chatbots) | Disclosures and safeguards for AI companions | Pets and guides are scripted, not generative chatbots; no open conversation, no dependency mechanics |
| **Apple Kids Category / Google Families** | No third-party analytics or ads, parental gate before settings and external actions | None included; parental gate before settings, sharing and data deletion |

## Rules for future changes

1. Never use EAS Update for remote config, experiments or per-user targeting: updates ship the same bundle to every install on a channel.
2. Any feature that sends data off the device needs a privacy review and, for under-13s, verifiable parental consent *before* it ships.
3. Never add free-text input for children.
4. Keep data minimization: days, not timestamps; aggregates, not raw events; bounded retention for recordings.
5. Keep the microphone tap-to-use only. No background listening, ever.
