import type { Resource } from "../types";
import { OSM_ATTRIBUTION, buildOverpassQuery, parseOverpass, type OverpassElement } from "./osm";

/**
 * Network layer for resource data. All I/O lives here; the logic in ../filters, ../recommend
 * and ./osm stays pure.
 *
 * One live source today: OpenStreetMap via the public Overpass API. There is no fallback
 * data. If OSM can't be reached we say so (see SourceStatus) instead of inventing listings.
 * Crisis lines are static facts in ../crisis and don't depend on this layer.
 *
 * Overpass etiquette: https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances
 */

export const OSM_SOURCE = "OpenStreetMap";

/** Public Overpass instances, tried in order. */
export const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

const USER_AGENT = "MindEase/1.0 (Cosmo Hacks 2026 student project)";
const REQUEST_TIMEOUT_MS = 30_000;
const CACHE_DURATION_MS = 1000 * 60 * 30;

/** A data source failed to deliver. `source` names it; the message is safe to show a user. */
export class DataSourceError extends Error {
  readonly source: string;
  constructor(source: string, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "DataSourceError";
    this.source = source;
  }
}

/** Outcome of one source for one search, so the UI can be honest about what it did and didn't see. */
export interface SourceStatus {
  name: string;
  ok: boolean;
  count: number;
  attribution: string;
  /** Short, user-safe reason when `ok` is false. */
  error?: string;
}

export interface FetchResult {
  resources: Resource[];
  sources: SourceStatus[];
}

export interface OverpassDeps {
  fetchImpl?: typeof fetch;
  endpoints?: string[];
  timeoutMs?: number;
}

// Only successes are cached, so a failed request is retried on the next search.
const memoryCache = new Map<string, { data: Resource[]; timestamp: number }>();

/** Round to ~1 km so nearby searches share a cache entry. */
function cacheKey(lat: number, lon: number, radiusKm: number): string {
  return `osm:${lat.toFixed(2)}:${lon.toFixed(2)}:${Math.round(radiusKm)}`;
}

/** Ask each Overpass endpoint in turn; the first usable answer wins. */
export async function fetchOsmResources(
  lat: number,
  lon: number,
  radiusKm: number,
  deps: OverpassDeps = {}
): Promise<Resource[]> {
  const { fetchImpl = fetch, endpoints = OVERPASS_ENDPOINTS, timeoutMs = REQUEST_TIMEOUT_MS } = deps;
  const key = cacheKey(lat, lon, radiusKm);
  const cached = memoryCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION_MS) return cached.data;

  const query = buildOverpassQuery(lat, lon, radiusKm);
  let lastCause: unknown;

  for (const endpoint of endpoints) {
    try {
      const response = await fetchImpl(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": USER_AGENT },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(timeoutMs),
        cache: "no-store",
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const json = (await response.json()) as { elements?: OverpassElement[]; remark?: string };
      if (!Array.isArray(json.elements)) throw new Error("response has no elements");
      // Overpass answers 200 with a partial result and a remark when it runs out of time or memory.
      if (json.remark && /runtime error|timed out|out of memory/i.test(json.remark)) {
        throw new Error(`Overpass remark: ${json.remark}`);
      }

      const data = parseOverpass(json.elements);
      memoryCache.set(key, { data, timestamp: Date.now() });
      return data;
    } catch (error) {
      lastCause = error;
    }
  }

  throw new DataSourceError(OSM_SOURCE, "The OpenStreetMap service did not respond.", { cause: lastCause });
}

/**
 * Gather resources from every source. Never throws: a failing source is reported in
 * `sources` and contributes nothing, so the caller can say what is missing.
 */
export async function fetchAllResources(lat: number, lon: number, radiusKm: number): Promise<FetchResult> {
  try {
    const resources = await fetchOsmResources(lat, lon, radiusKm);
    return {
      resources,
      sources: [{ name: OSM_SOURCE, ok: true, count: resources.length, attribution: OSM_ATTRIBUTION }],
    };
  } catch (error) {
    const message = error instanceof DataSourceError ? error.message : "Unexpected error reading map data.";
    console.error("Resource fetch failed:", error);
    return {
      resources: [],
      sources: [{ name: OSM_SOURCE, ok: false, count: 0, attribution: OSM_ATTRIBUTION, error: message }],
    };
  }
}
