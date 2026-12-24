import { describe, expect, it } from "vitest";
import { parseStoredLocation } from "@/lib/mental-health/location";

describe("parseStoredLocation", () => {
  it("accepts a well-formed location", () => {
    expect(parseStoredLocation({ lat: 30.27, lon: -97.74, label: "Austin", radiusKm: 25 })).toEqual({
      lat: 30.27,
      lon: -97.74,
      label: "Austin",
      radiusKm: 25,
    });
  });

  it("falls back to the default radius when the stored one is unusable", () => {
    expect(parseStoredLocation({ lat: 1, lon: 2, label: "x", radiusKm: -5 })?.radiusKm).toBe(50);
    expect(parseStoredLocation({ lat: 1, lon: 2, label: "x" })?.radiusKm).toBe(50);
  });

  it("rejects anything that is not a usable place", () => {
    expect(parseStoredLocation(null)).toBeNull();
    expect(parseStoredLocation("Austin")).toBeNull();
    expect(parseStoredLocation({ lat: "1", lon: 2, label: "x" })).toBeNull();
    expect(parseStoredLocation({ lat: 91, lon: 2, label: "x" })).toBeNull();
    expect(parseStoredLocation({ lat: 1, lon: 181, label: "x" })).toBeNull();
    expect(parseStoredLocation({ lat: 1, lon: 2 })).toBeNull();
    expect(parseStoredLocation({ lat: NaN, lon: 2, label: "x" })).toBeNull();
  });

  it("bounds the label", () => {
    expect(parseStoredLocation({ lat: 1, lon: 2, label: "x".repeat(1000) })?.label).toHaveLength(200);
  });
});
