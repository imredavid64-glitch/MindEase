/**
 * Pure helpers for place search. The network call lives in the route handler.
 * Source: Nominatim search API, https://nominatim.org/release-docs/latest/api/Search/
 * Data © OpenStreetMap contributors (ODbL).
 */

export interface GeocodeResult {
  lat: number;
  lon: number;
  displayName: string;
}

/** Longest place query we will send on. */
export const MAX_PLACE_QUERY_LENGTH = 120;

/** Trims and bounds a typed place name. Returns null when it is too short to search. */
export function cleanPlaceQuery(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const q = raw.trim().replace(/\s+/g, " ").slice(0, MAX_PLACE_QUERY_LENGTH);
  return q.length >= 2 ? q : null;
}

/** Turns a Nominatim JSON array into results, dropping anything malformed. */
export function parseNominatim(data: unknown): GeocodeResult[] {
  if (!Array.isArray(data)) return [];
  const out: GeocodeResult[] = [];
  for (const item of data) {
    if (typeof item !== "object" || item === null) continue;
    const rec = item as Record<string, unknown>;
    const lat = Number.parseFloat(String(rec.lat));
    const lon = Number.parseFloat(String(rec.lon));
    const name = rec.display_name;
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) continue;
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) continue;
    if (typeof name !== "string" || !name.trim()) continue;
    out.push({ lat, lon, displayName: name });
  }
  return out;
}
