import { describe, expect, it } from "vitest";
import { cleanPlaceQuery, parseNominatim } from "@/lib/mental-health/data/geocode";

describe("cleanPlaceQuery", () => {
  it("trims, collapses spaces and bounds the length", () => {
    expect(cleanPlaceQuery("  Austin,   TX ")).toBe("Austin, TX");
    expect(cleanPlaceQuery("x".repeat(500))).toHaveLength(120);
  });

  it("rejects non-strings and queries that are too short", () => {
    expect(cleanPlaceQuery(undefined)).toBeNull();
    expect(cleanPlaceQuery(42)).toBeNull();
    expect(cleanPlaceQuery(" a ")).toBeNull();
  });
});

describe("parseNominatim", () => {
  it("reads Nominatim's string coordinates as numbers", () => {
    const out = parseNominatim([{ lat: "30.2711", lon: "-97.7437", display_name: "Austin, Texas, United States" }]);
    expect(out).toEqual([{ lat: 30.2711, lon: -97.7437, displayName: "Austin, Texas, United States" }]);
  });

  it("drops malformed and out-of-range entries instead of passing them on", () => {
    const out = parseNominatim([
      null,
      "nope",
      { lat: "abc", lon: "1", display_name: "bad lat" },
      { lat: "91", lon: "1", display_name: "lat out of range" },
      { lat: "1", lon: "181", display_name: "lon out of range" },
      { lat: "1", lon: "1" },
      { lat: "1", lon: "2", display_name: "ok" },
    ]);
    expect(out.map((r) => r.displayName)).toEqual(["ok"]);
  });

  it("returns an empty list for anything that is not an array", () => {
    expect(parseNominatim({ error: "x" })).toEqual([]);
    expect(parseNominatim(undefined)).toEqual([]);
  });
});
