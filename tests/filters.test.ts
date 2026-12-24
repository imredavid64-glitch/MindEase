import { describe, expect, it } from "vitest";
import { filterResources, haversineKm, paginate, sanitizeFilters, withDistance } from "@/lib/mental-health/filters";
import { get988Resource } from "@/lib/mental-health/crisis";
import { DEFAULT_FILTER_STATE, type FilterState } from "@/lib/mental-health/types";
import { counselor } from "./helpers";

const filters = (o: Partial<FilterState> = {}): FilterState => ({ ...DEFAULT_FILTER_STATE, ...o });

describe("withDistance", () => {
  it("never filters out a nationwide line by distance", () => {
    // User is ~10,000 km from the (0, 0) placeholder coordinates of 988.
    const out = withDistance([get988Resource()], -33.9, 151.2, 50);
    expect(out).toHaveLength(1);
    expect(out[0].distanceKm).toBe(0);
  });

  it("drops places beyond the maximum distance and keeps near ones", () => {
    const near = counselor({ id: "near" as never, latitude: 40.01, longitude: -74.0 });
    const far = counselor({ id: "far" as never, latitude: 41.5, longitude: -74.0 });
    const out = withDistance([near, far], 40.0, -74.0, 50);
    expect(out.map((r) => r.id)).toEqual(["near"]);
    expect(out[0].distanceKm).toBeGreaterThan(0.5);
  });
});

describe("haversineKm", () => {
  it("is ~111 km per degree of latitude", () => {
    expect(haversineKm(0, 0, 1, 0)).toBeCloseTo(111.19, 1);
  });
});

describe("filterResources: unknown is not a mismatch", () => {
  const unknown = counselor({ id: "unknown" as never });

  it("keeps a resource whose languages are not stated, drops one that states others", () => {
    const stated = counselor({ id: "stated" as never, languages: ["vi"] });
    const out = filterResources([unknown, stated], filters({ languages: ["es"] }));
    expect(out.map((r) => r.id)).toEqual(["unknown"]);
  });

  it("matches a stated language", () => {
    const es = counselor({ id: "es" as never, languages: ["es"] });
    expect(filterResources([es], filters({ languages: ["es"] }))).toHaveLength(1);
  });

  it("keeps unstated insurance, drops stated mismatch, treats free as fine for uninsured", () => {
    const private_ = counselor({ id: "p" as never, acceptsInsurance: ["private"] });
    const free = counselor({ id: "f" as never, acceptsInsurance: ["free"] });
    const out = filterResources([unknown, private_, free], filters({ insurance: ["uninsured"] }));
    expect(out.map((r) => r.id).sort()).toEqual(["f", "unknown"]);
  });

  it("virtualOnly needs a stated yes", () => {
    const yes = counselor({ id: "y" as never, virtual: true });
    const no = counselor({ id: "n" as never, virtual: false });
    expect(filterResources([unknown, yes, no], filters({ virtualOnly: true })).map((r) => r.id)).toEqual(["y"]);
  });

  it("acceptingNewOnly hides only providers known to be full", () => {
    const full = counselor({ id: "full" as never, acceptingNew: false });
    const open = counselor({ id: "open" as never, acceptingNew: true });
    expect(filterResources([unknown, full, open], filters({ acceptingNewOnly: true })).map((r) => r.id)).toEqual(["unknown", "open"]);
  });

  it("cost range hides only a stated price outside it", () => {
    const cheap = counselor({ id: "cheap" as never, costRange: { min: 20, max: 40 } });
    const dear = counselor({ id: "dear" as never, costRange: { min: 200, max: 300 } });
    const out = filterResources([unknown, cheap, dear], filters({ costRange: { min: 0, max: 100 } }));
    expect(out.map((r) => r.id)).toEqual(["unknown", "cheap"]);
  });
});

describe("filterResources: text query", () => {
  const a = counselor({ id: "a" as never, name: "Calm Space", specialties: ["anxiety", "teen"] });
  const b = counselor({ id: "b" as never, name: "Other Place", specialties: ["grief"] });

  it("requires every word, in any order", () => {
    expect(filterResources([a, b], filters({ query: "teen anxiety" })).map((r) => r.id)).toEqual(["a"]);
    expect(filterResources([a, b], filters({ query: "teen grief" }))).toEqual([]);
  });

  it("never hides a crisis line", () => {
    const out = filterResources([get988Resource()], filters({ query: "something unrelated" }));
    expect(out).toHaveLength(1);
  });
});

describe("paginate", () => {
  it("reports total and whether more remain", () => {
    expect(paginate([1, 2, 3, 4, 5], 0, 2)).toEqual({ items: [1, 2], total: 5, hasMore: true });
    expect(paginate([1, 2, 3, 4, 5], 4, 2)).toEqual({ items: [5], total: 5, hasMore: false });
    expect(paginate([1, 2], -3, 5).items).toEqual([1, 2]);
  });
});

describe("sanitizeFilters", () => {
  it("returns defaults for garbage", () => {
    expect(sanitizeFilters(null)).toEqual(DEFAULT_FILTER_STATE);
    expect(sanitizeFilters("nope")).toEqual(DEFAULT_FILTER_STATE);
    expect(sanitizeFilters({ types: "counselor", languages: 5, maxDistanceKm: "far" })).toEqual(DEFAULT_FILTER_STATE);
  });

  it("keeps valid values and drops unknown ones", () => {
    const f = sanitizeFilters({
      types: ["counselor", "bogus"],
      languages: ["es", "xx"],
      insurance: ["medicaid", "gold-plan"],
      virtualOnly: true,
      maxDistanceKm: 9999,
      costRange: { min: 0, max: 80 },
      query: "x".repeat(500),
    });
    expect(f.types).toEqual(["counselor"]);
    expect(f.languages).toEqual(["es"]);
    expect(f.insurance).toEqual(["medicaid"]);
    expect(f.virtualOnly).toBe(true);
    expect(f.maxDistanceKm).toBe(200);
    expect(f.costRange).toEqual({ min: 0, max: 80 });
    expect(f.query).toHaveLength(200);
  });
});
