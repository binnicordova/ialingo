# ADR 0012: Sharing comes before more time, and there is always a limit

- **Status:** Accepted
- **Date:** 2026-12-21

## Context

When the daily limit ran out, the bedtime screen only sent a grown-up to the parent area, where "Give 10 more minutes" added time in one tap. The settings also offered "No limit", which turned the bedtime screen off entirely. Two goals: healthier play (a limit that always exists) and helping families discover iaLingo by word of mouth, at the moment a grown-up is already deciding about more play time.

## Decision

1. **No "no limit".** The daily limit is always one of 10, 15, 20, 30, 45 or 60 minutes (`Settings.dailyLimitMinutes: number`). Saves from before this change that hold `null` restore as 60 (that family chose the most time); any other value is clamped to the options (`normalizeDailyLimit`, also applied by `updateSettings`).
2. **Share, then +10 minutes.** The bedtime screen shows "Share & add 10 min". A grown-up passes the parental gate, the system share sheet opens with one line about the app (in their language) and its store links, and when the sheet closes the extra minutes are added and the pet wakes up. The parent area's extra-time button runs the same flow (it is already behind the gate).
3. **Sharing is offered, never required.** The minutes come whether the grown-up shared or closed the sheet. App Store Review Guideline 3.2.2 does not allow making an action like sharing a condition for using a feature, and Android's share sheet cannot tell a share from a cancel anyway.
4. **Nothing leaves the app by itself.** The message contains no data about the child (no pet name, no progress). The app sends nothing; the grown-up chooses where the message goes in the operating system's sheet. The Google Play link comes from the package id; there is no App Store link until the app has an Apple ID (`STORE_LINKS.appStore`), so the message tells iPhone families to search for iaLingo.

## Consequences

- Kids Category: sharing stays behind the parental gate (`ParentGateModal`), like certificates and postcards.
- The QA walkthrough's bedtime step covers the share button; on the web, where there is no share sheet, the minutes are still added.
- When the app is live on the App Store, set `STORE_LINKS.appStore` and ship it as an update.
