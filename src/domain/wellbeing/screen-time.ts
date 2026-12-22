import type { DayKey } from '../shared/day';

/**
 * Daily play-time budget set by a parent. When it runs out the pet goes to
 * sleep: a calm, story-based stop instead of a nagging pop-up (Pillar 4).
 * Only active play time is counted (the app in the foreground). There is
 * always a limit: "no limit" was removed in v1.5 (ADR 0012).
 */
export const SCREEN_TIME_OPTIONS_MINUTES = [10, 15, 20, 30, 45, 60] as const;
export const DEFAULT_DAILY_LIMIT_MINUTES = 30;
export const MIN_DAILY_LIMIT_MINUTES = SCREEN_TIME_OPTIONS_MINUTES[0];
export const MAX_DAILY_LIMIT_MINUTES = SCREEN_TIME_OPTIONS_MINUTES[SCREEN_TIME_OPTIONS_MINUTES.length - 1];
/** Minutes a grown-up adds from the bedtime screen or the parent area (after the share sheet). */
export const EXTRA_TIME_MINUTES = 10;

/**
 * A daily limit read from storage or from a settings change. Saves from
 * before v1.5 may hold null ("no limit"): that family chose the most time,
 * so it becomes the longest option. Anything else is kept within the options.
 */
export function normalizeDailyLimit(value: unknown): number {
  if (value === null) return MAX_DAILY_LIMIT_MINUTES;
  if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_DAILY_LIMIT_MINUTES;
  return Math.min(MAX_DAILY_LIMIT_MINUTES, Math.max(MIN_DAILY_LIMIT_MINUTES, Math.round(value)));
}

export interface ScreenTime {
  readonly day: DayKey;
  readonly secondsUsed: number;
  readonly bonusMinutes: number;
}

export function createScreenTime(today: DayKey): ScreenTime {
  return { day: today, secondsUsed: 0, bonusMinutes: 0 };
}

/** Starts a fresh budget when the calendar day changes. */
export function rollOverDay(state: ScreenTime, today: DayKey): ScreenTime {
  return state.day === today ? state : createScreenTime(today);
}

export function addUsage(state: ScreenTime, seconds: number, today: DayKey): ScreenTime {
  const current = rollOverDay(state, today);
  return { ...current, secondsUsed: current.secondsUsed + Math.max(0, Math.round(seconds)) };
}

export function grantExtraTime(state: ScreenTime, minutes: number, today: DayKey): ScreenTime {
  const current = rollOverDay(state, today);
  return { ...current, bonusMinutes: current.bonusMinutes + Math.max(0, minutes) };
}

/** Seconds left today. */
export function secondsLeft(state: ScreenTime, limitMinutes: number, today: DayKey): number {
  const current = rollOverDay(state, today);
  return Math.max(0, (limitMinutes + current.bonusMinutes) * 60 - current.secondsUsed);
}

export function isLimitReached(state: ScreenTime, limitMinutes: number, today: DayKey): boolean {
  return secondsLeft(state, limitMinutes, today) <= 0;
}
