import { describe, expect, it } from "vitest";
import { explainRecommendation, recommend } from "@/lib/mental-health/recommend";
import { DEFAULT_FILTER_STATE, type FilterState } from "@/lib/mental-health/types";
import { counselor, params } from "./helpers";

const withFilters = (o: Partial<FilterState>) => params({ filters: { ...DEFAULT_FILTER_STATE, ...o } });

describe("recommend: ordinary search", () => {
  it("does not add crisis lines to results by itself", () => {
    const r = recommend([counselor()], params());
    expect(r.isCrisisMode).toBe(false);
    expect(r.resources.map((x) => x.type)).toEqual(["counselor"]);
  });

  it("returns an empty list, not an error, when there is no data", () => {
    const r = recommend([], params());
    expect(r.resources).toEqual([]);
    expect(r.total).toBe(0);
  });

  it("ranks a record with contact details above a bare pin at the same distance", () => {
    const bare = counselor({ id: "bare" as never });
    const rich = counselor({ id: "rich" as never, phone: "555-0100", website: "https://x.example/", hours: "Mo-Fr 09:00-17:00" });
    const r = recommend([bare, rich], params());
    expect(r.resources.map((x) => x.id)).toEqual(["rich", "bare"]);
  });

  it("ranks a nearer record above a farther one", () => {
    const near = counselor({ id: "near" as never, latitude: 40.01 });
    const far = counselor({ id: "far" as never, latitude: 40.3 });
    expect(recommend([far, near], params()).resources.map((x) => x.id)).toEqual(["near", "far"]);
  });
});

describe("recommend: crisis mode", () => {
  const sentence = "I feel hopeless and alone, I want to die";

  it("adds both crisis lines and puts them first", () => {
    const r = recommend([counselor()], withFilters({ query: sentence }));
    expect(r.isCrisisMode).toBe(true);
    expect(r.resources.slice(0, 2).every((x) => x.type === "crisis-line")).toBe(true);
  });

  it("is not narrowed by the sentence the person typed", () => {
    const r = recommend([counselor({ name: "Calm Space" })], withFilters({ query: sentence }));
    expect(r.resources.some((x) => x.type === "counselor")).toBe(true);
  });

  it("keeps the crisis lines even when the filters would exclude them", () => {
    const r = recommend(
      [counselor()],
      withFilters({ query: sentence, types: ["counselor"], languages: ["vi"], insurance: ["medicaid"], maxDistanceKm: 1 })
    );
    expect(r.resources.filter((x) => x.type === "crisis-line")).toHaveLength(2);
  });

  it("still returns the crisis lines when map data is unavailable", () => {
    const r = recommend([], withFilters({ query: sentence }));
    expect(r.resources.map((x) => x.type)).toEqual(["crisis-line", "crisis-line"]);
  });

  it("returns crisis lines for a user thousands of km from the placeholder coordinates", () => {
    const r = recommend([], { ...withFilters({ query: sentence }), lat: -33.9, lon: 151.2 });
    expect(r.resources).toHaveLength(2);
  });
});

describe("explainRecommendation", () => {
  it("lists rules with their share of the ranking, largest first", () => {
    const lines = explainRecommendation(counselor({ phone: "555" }), params());
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.every((l) => /^\w+: \d+% of the ranking$/.test(l))).toBe(true);
    const pct = lines.map((l) => Number(/(\d+)%/.exec(l)![1]));
    expect([...pct].sort((a, b) => b - a)).toEqual(pct);
  });
});
