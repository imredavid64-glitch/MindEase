import type { MoodEntry } from "./types";

/**
 * Mood check-in maths. Pure, no storage, no network.
 *
 * This is a personal log, not a screening instrument: PHQ-2 / GAD-2 are validated clinical
 * tools that need validated translations, so they are deliberately not reimplemented here.
 */

export const MIN_RATING = 1;
export const MAX_RATING = 10;

export type Trend = "improving" | "declining" | "stable" | "unknown";

/** How many of the newest entries the trend looks at. */
export const TREND_WINDOW = 14;
/** The trend needs at least this many entries so each half has two. */
export const TREND_MIN_ENTRIES = 4;
/**
 * Half a rating step. Ratings are whole numbers, so an average that moved by less than
 * this is smaller than any single change a person can record. This is a display
 * convention for "about the same", not a clinical threshold.
 */
export const TREND_BAND = 0.5;

export function isValidRating(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= MIN_RATING && value <= MAX_RATING;
}

/** Local calendar date as YYYY-MM-DD (the person's own day, not UTC). */
export function localDate(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function newestFirst(entries: readonly MoodEntry[]): MoodEntry[] {
  return [...entries].sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
}

const mean = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

/** Average rating over all entries, or null when there are none. */
export function averageRating(entries: readonly MoodEntry[]): number | null {
  if (entries.length === 0) return null;
  return mean(entries.map((e) => e.rating));
}

/**
 * Compares the average of the newest half of the last {@link TREND_WINDOW} entries with the
 * average of the older half. Returns "unknown" until there are enough entries to say anything.
 */
export function computeTrend(entries: readonly MoodEntry[]): Trend {
  const recent = newestFirst(entries).slice(0, TREND_WINDOW);
  if (recent.length < TREND_MIN_ENTRIES) return "unknown";

  const half = Math.floor(recent.length / 2);
  const newer = mean(recent.slice(0, half).map((e) => e.rating));
  const older = mean(recent.slice(recent.length - half).map((e) => e.rating));
  const diff = newer - older;

  if (diff >= TREND_BAND) return "improving";
  if (diff <= -TREND_BAND) return "declining";
  return "stable";
}
