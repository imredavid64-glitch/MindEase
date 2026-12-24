import { NextResponse } from "next/server";
import { fetchAllResources } from "@/lib/mental-health/data/client";
import { recommend } from "@/lib/mental-health/recommend";
import { sanitizeFilters } from "@/lib/mental-health/filters";
import { getAllCrisisResources } from "@/lib/mental-health/crisis";
import { DEFAULT_SEARCH_PARAMS } from "@/lib/mental-health/types";

/**
 * Search API: finds mental health resources near a location.
 *
 * POST, not GET, on purpose: the filters carry free text a person typed about how they feel,
 * and that must not end up in URLs, server logs or a CDN cache key. Responses are never cached.
 *
 * Body: { lat, lon, radiusKm?, offset?, limit?, filters? }
 *
 * Besides the ranked results the response says what each data source did (`sources`) and always
 * carries the crisis lines (`crisisLines`), so a map-data outage shows an honest message with
 * working help rather than an empty list.
 */

// Overpass can take ~25 s per attempt (see data/client.ts).
export const maxDuration = 60;

const NO_STORE = { "Cache-Control": "no-store" };

function numberInRange(value: unknown, min: number, max: number): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max ? value : null;
}

export async function POST(request: Request): Promise<NextResponse> {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object") throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Request body must be a JSON object" }, { status: 400, headers: NO_STORE });
  }

  const lat = numberInRange(body.lat, -90, 90);
  const lon = numberInRange(body.lon, -180, 180);
  if (lat === null || lon === null) {
    return NextResponse.json({ error: "lat and lon are required" }, { status: 400, headers: NO_STORE });
  }

  const radiusKm = numberInRange(body.radiusKm, 1, 200) ?? DEFAULT_SEARCH_PARAMS.radiusKm;
  const offset = Math.floor(numberInRange(body.offset, 0, 10_000) ?? 0);
  const limit = Math.floor(numberInRange(body.limit, 1, 50) ?? DEFAULT_SEARCH_PARAMS.limit);
  const filters = sanitizeFilters(body.filters);

  const { resources, sources } = await fetchAllResources(lat, lon, radiusKm);
  const result = recommend(resources, {
    ...DEFAULT_SEARCH_PARAMS,
    lat,
    lon,
    radiusKm,
    offset,
    limit,
    filters,
  });

  return NextResponse.json(
    {
      resources: result.resources,
      total: result.total,
      hasMore: result.hasMore,
      isCrisisMode: result.isCrisisMode,
      crisisRisk: result.crisisRisk,
      appliedFilters: result.appliedFilters,
      sources,
      degraded: sources.some((s) => !s.ok),
      crisisLines: getAllCrisisResources(),
    },
    { headers: NO_STORE }
  );
}
