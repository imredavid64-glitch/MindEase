import { describe, expect, it } from "vitest";
import { averageRating, computeTrend, isValidRating, localDate } from "@/lib/mental-health/checkin";
import type { MoodEntry, MoodEntryId } from "@/lib/mental-health/types";

let n = 0;
const entry = (rating: number): MoodEntry => {
  n += 1;
  // createdAt increases with n, so later calls are newer.
  const stamp = new Date(Date.UTC(2026, 0, 1, 0, n)).toISOString();
  return { id: `m${n}` as MoodEntryId, date: stamp.slice(0, 10), rating, tags: [], createdAt: stamp, updatedAt: stamp };
};
const series = (...ratings: number[]) => ratings.map(entry);

describe("isValidRating", () => {
  it("accepts whole numbers 1 to 10 only", () => {
    expect([1, 5, 10].every(isValidRating)).toBe(true);
    expect([0, 11, 5.5, NaN, "5", null, undefined].some(isValidRating)).toBe(false);
  });
});

describe("localDate", () => {
  it("formats the local calendar day with zero padding", () => {
    expect(localDate(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
    expect(localDate(new Date(2026, 11, 24, 0, 0))).toBe("2026-12-24");
  });
});

describe("averageRating", () => {
  it("is null with no entries and the mean otherwise", () => {
    expect(averageRating([])).toBeNull();
    expect(averageRating(series(4, 6, 8))).toBe(6);
  });
});

describe("computeTrend", () => {
  it("does not guess from too little data", () => {
    expect(computeTrend([])).toBe("unknown");
    expect(computeTrend(series(5, 5, 5))).toBe("unknown");
  });

  it("is improving when recent entries are clearly higher than older ones", () => {
    expect(computeTrend(series(2, 3, 6, 7))).toBe("improving");
  });

  it("is declining when recent entries are clearly lower", () => {
    expect(computeTrend(series(8, 7, 4, 3))).toBe("declining");
  });

  it("is stable when the averages are within half a point", () => {
    expect(computeTrend(series(5, 5, 5, 5))).toBe("stable");
    expect(computeTrend(series(5, 6, 5, 6))).toBe("stable");
  });

  it("does not depend on the order entries are passed in", () => {
    const s = series(2, 3, 6, 7);
    expect(computeTrend([...s].reverse())).toBe("improving");
  });

  it("only looks at the newest 14 entries", () => {
    // 20 old low entries followed by 14 steady ones: the old lows are outside the window.
    const old = series(...Array(20).fill(1));
    const recent = series(...Array(14).fill(7));
    expect(computeTrend([...old, ...recent])).toBe("stable");
  });
});
