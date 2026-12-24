import type { InsuranceType, LanguageCode, Resource, ResourceId, ResourceType } from "../types";
import { isSupportedLanguage } from "../i18n/translations";

/**
 * Pure OpenStreetMap helpers: build the Overpass query, turn elements into Resources.
 * No network here (see client.ts), so everything in this file is unit-testable.
 *
 * Rule for this file: a field is filled ONLY when OSM states it. Missing means unknown
 * (empty array / null / undefined), never a plausible-looking default.
 *
 * Tags were chosen from OSM tag usage counts (taginfo.openstreetmap.org, checked 2026-12-24):
 *   healthcare=psychotherapist  11,249     healthcare=counselling       4,874
 *   healthcare:speciality=psychiatry 5,482 healthcare=psychologist         33
 *   healthcare=mental_health        27     healthcare=psychiatrist          4
 *   amenity=counselling              0
 * The first two groups carry real data; the last three barely exist, so they are matched
 * only for completeness. Data licence: ODbL, attribution required (OSM_ATTRIBUTION).
 */

export const OSM_ATTRIBUTION = "© OpenStreetMap contributors (ODbL)";

export interface OverpassElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

const MAX_RADIUS_KM = 200;

/** Overpass QL for mental-health providers within `radiusKm` of a point. */
export function buildOverpassQuery(lat: number, lon: number, radiusKm: number): string {
  const meters = Math.round(Math.min(Math.max(radiusKm, 1), MAX_RADIUS_KM) * 1000);
  const around = `(around:${meters},${lat},${lon})`;
  return [
    "[out:json][timeout:25];",
    "(",
    `  nwr["healthcare"~"^(psychotherapist|counselling|psychologist|psychiatrist|mental_health)$"]${around};`,
    `  nwr["healthcare:speciality"~"(^|;)(psychiatry|psychotherapy|psychology)(;|$)"]${around};`,
    ");",
    "out center tags;",
  ].join("\n");
}

const PROVIDER_HEALTHCARE = new Set(["psychotherapist", "counselling", "psychologist", "psychiatrist", "mental_health"]);

/** Map OSM tags to our resource type. */
export function inferResourceType(tags: Record<string, string>): ResourceType {
  if (tags["amenity"] === "hospital" || tags["healthcare"] === "hospital") return "hospital";
  if (tags["healthcare"] && PROVIDER_HEALTHCARE.has(tags["healthcare"])) return "counselor";
  // Matched only through healthcare:speciality (e.g. a clinic or doctor with a psychiatry speciality).
  return "clinic";
}

/**
 * Accept only http(s) links. OSM is user-edited, and these values end up in <a href>, so a
 * `javascript:` or `data:` value must never get through. Scheme-less values get https://.
 */
export function safeUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const value = raw.split(";")[0].trim();
  if (!value) return undefined;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function safeEmail(raw: string | undefined): string | undefined {
  const value = raw?.split(";")[0].trim();
  return value && /^[^@\s<>"]+@[^@\s<>"]+\.[^@\s<>"]+$/.test(value) ? value : undefined;
}

/** OSM `language:xx=yes` keys, restricted to the languages this app supports. */
function parseLanguages(tags: Record<string, string>): LanguageCode[] {
  const found: LanguageCode[] = [];
  for (const [key, value] of Object.entries(tags)) {
    const match = /^language:([a-z]{2,3})$/.exec(key);
    if (match && value === "yes" && isSupportedLanguage(match[1]) && !found.includes(match[1])) {
      found.push(match[1]);
    }
  }
  return found;
}

function parseSpecialities(tags: Record<string, string>): string[] {
  return (tags["healthcare:speciality"] ?? "")
    .split(";")
    .map((s) => s.trim().replace(/_/g, " "))
    .filter(Boolean);
}

function parseCheckDate(raw: string | undefined): string | null {
  return raw && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : null;
}

/** Convert one Overpass element; null if it can't be shown (no name or no position). */
export function elementToResource(el: OverpassElement): Resource | null {
  const tags = el.tags ?? {};
  const name = tags["name"]?.trim();
  if (!name) return null;

  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (typeof lat !== "number" || typeof lon !== "number") return null;

  const type = inferResourceType(tags);
  const specialities = parseSpecialities(tags);
  const acceptsInsurance: InsuranceType[] = tags["fee"] === "no" ? ["free"] : [];

  const base = {
    id: `osm-${el.type}-${el.id}` as ResourceId,
    name,
    description: tags["description"]?.trim() ?? "",
    address: [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" "),
    city: tags["addr:city"] ?? "",
    state: tags["addr:state"] ?? "",
    postalCode: tags["addr:postcode"] ?? "",
    country: tags["addr:country"] ?? "",
    latitude: lat,
    longitude: lon,
    phone: (tags["phone"] ?? tags["contact:phone"] ?? "").split(";")[0].trim(),
    website: safeUrl(tags["website"] ?? tags["contact:website"]),
    email: safeEmail(tags["email"] ?? tags["contact:email"]),
    languages: parseLanguages(tags),
    acceptsInsurance,
    hours: tags["opening_hours"]?.trim() || null,
    virtual: null,
    acceptingNew: null,
    source: "OpenStreetMap",
    sourceUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
    lastVerified: parseCheckDate(tags["check_date"]),
  };

  switch (type) {
    case "hospital":
      return { ...base, type };
    case "clinic": {
      const services: Array<"therapy" | "psychiatry"> = [];
      if (specialities.includes("psychiatry")) services.push("psychiatry");
      if (specialities.some((s) => s === "psychotherapy" || s === "psychology")) services.push("therapy");
      return { ...base, type, services };
    }
    default:
      return { ...base, type: "counselor", credentials: [], specialties: specialities };
  }
}

/** Convert a full Overpass response; skips unusable elements. */
export function parseOverpass(elements: OverpassElement[]): Resource[] {
  const seen = new Set<string>();
  const out: Resource[] = [];
  for (const el of elements) {
    const resource = elementToResource(el);
    if (resource && !seen.has(resource.id)) {
      seen.add(resource.id);
      out.push(resource);
    }
  }
  return out;
}
