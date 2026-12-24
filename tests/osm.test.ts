import { describe, expect, it } from "vitest";
import {
  buildOverpassQuery,
  elementToResource,
  inferResourceType,
  parseOverpass,
  safeUrl,
  type OverpassElement,
} from "@/lib/mental-health/data/osm";

const node = (id: number, tags: Record<string, string>, extra: Partial<OverpassElement> = {}): OverpassElement => ({
  type: "node",
  id,
  lat: 40.7,
  lon: -74.0,
  tags,
  ...extra,
});

describe("buildOverpassQuery", () => {
  it("searches the tags that actually carry data, around the point", () => {
    const q = buildOverpassQuery(40.7, -74.0, 10);
    expect(q).toContain("psychotherapist|counselling");
    expect(q).toContain('"healthcare:speciality"');
    expect(q).toContain("(around:10000,40.7,-74)");
    expect(q).toContain("out center tags;");
  });

  it("clamps the radius to 1..200 km", () => {
    expect(buildOverpassQuery(0, 0, 9999)).toContain("around:200000");
    expect(buildOverpassQuery(0, 0, 0)).toContain("around:1000");
  });
});

describe("elementToResource", () => {
  it("leaves everything the record does not state as unknown", () => {
    const r = elementToResource(node(1, { name: "Calm Space", healthcare: "psychotherapist" }));
    expect(r).not.toBeNull();
    expect(r!.phone).toBe("");
    expect(r!.languages).toEqual([]);
    expect(r!.acceptsInsurance).toEqual([]);
    expect(r!.hours).toBeNull();
    expect(r!.virtual).toBeNull();
    expect(r!.acceptingNew).toBeNull();
    expect(r!.lastVerified).toBeNull();
    expect(r!.website).toBeUndefined();
    expect(r!.source).toBe("OpenStreetMap");
    expect(r!.sourceUrl).toBe("https://www.openstreetmap.org/node/1");
  });

  it("copies stated fields", () => {
    const r = elementToResource(
      node(2, {
        name: "Bright Minds",
        healthcare: "counselling",
        phone: "+1 212 555 0100; +1 212 555 0101",
        website: "brightminds.example",
        opening_hours: "Mo-Fr 09:00-17:00",
        "language:es": "yes",
        "language:fr": "yes",
        fee: "no",
        check_date: "2026-03-01",
        "addr:housenumber": "12",
        "addr:street": "Main St",
        "addr:city": "Newark",
      })
    )!;
    expect(r.phone).toBe("+1 212 555 0100");
    expect(r.website).toBe("https://brightminds.example/");
    expect(r.hours).toBe("Mo-Fr 09:00-17:00");
    expect(r.languages).toEqual(["es"]); // fr is not a supported language
    expect(r.acceptsInsurance).toEqual(["free"]);
    expect(r.lastVerified).toBe("2026-03-01");
    expect(r.address).toBe("12 Main St");
    expect(r.city).toBe("Newark");
  });

  it("ignores a malformed check_date", () => {
    expect(elementToResource(node(3, { name: "X", healthcare: "counselling", check_date: "last week" }))!.lastVerified).toBeNull();
  });

  it("skips elements with no name or no position", () => {
    expect(elementToResource(node(4, { healthcare: "counselling" }))).toBeNull();
    expect(elementToResource(node(5, { name: "No Pos", healthcare: "counselling" }, { lat: undefined, lon: undefined }))).toBeNull();
  });

  it("uses the centre of a way", () => {
    const r = elementToResource({
      type: "way",
      id: 9,
      center: { lat: 1.5, lon: 2.5 },
      tags: { name: "Clinic", healthcare: "psychotherapist" },
    })!;
    expect([r.latitude, r.longitude]).toEqual([1.5, 2.5]);
    expect(r.id).toBe("osm-way-9");
  });

  it("drops a javascript: website", () => {
    const r = elementToResource(node(6, { name: "Evil", healthcare: "counselling", website: "javascript:alert(1)" }))!;
    expect(r.website).toBeUndefined();
  });
});

describe("safeUrl", () => {
  it("accepts only http(s)", () => {
    expect(safeUrl("https://a.example/x")).toBe("https://a.example/x");
    expect(safeUrl("a.example")).toBe("https://a.example/");
    expect(safeUrl("data:text/html,<script>")).toBeUndefined();
    expect(safeUrl("ftp://a.example")).toBeUndefined();
    expect(safeUrl("")).toBeUndefined();
    expect(safeUrl(undefined)).toBeUndefined();
  });
});

describe("inferResourceType", () => {
  it("maps provider tags to counselor, speciality-only to clinic, hospital to hospital", () => {
    expect(inferResourceType({ healthcare: "psychotherapist" })).toBe("counselor");
    expect(inferResourceType({ healthcare: "counselling" })).toBe("counselor");
    expect(inferResourceType({ healthcare: "clinic", "healthcare:speciality": "psychiatry" })).toBe("clinic");
    expect(inferResourceType({ amenity: "hospital" })).toBe("hospital");
  });

  it("derives clinic services only from stated specialities", () => {
    const r = elementToResource(node(7, { name: "C", healthcare: "clinic", "healthcare:speciality": "psychiatry;psychotherapy" }))!;
    expect(r.type).toBe("clinic");
    if (r.type === "clinic") expect(r.services).toEqual(["psychiatry", "therapy"]);
  });
});

describe("parseOverpass", () => {
  it("skips unusable elements and de-duplicates", () => {
    const out = parseOverpass([
      node(1, { name: "A", healthcare: "counselling" }),
      node(1, { name: "A again", healthcare: "counselling" }),
      node(2, { healthcare: "counselling" }),
      node(3, { name: "B", healthcare: "counselling" }),
    ]);
    expect(out.map((r) => r.name)).toEqual(["A", "B"]);
  });
});
