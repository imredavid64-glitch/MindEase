import { NextResponse } from "next/server";
import { cleanPlaceQuery, parseNominatim } from "@/lib/mental-health/data/geocode";

/**
 * Place search: turns a typed city or postcode into coordinates using Nominatim
 * (OpenStreetMap). https://nominatim.org/release-docs/latest/api/Search/
 *
 * POST-only and never cached, so the place someone typed is not put in a URL, a CDN
 * cache key or an access log. Nominatim's usage policy asks for at most one request
 * per second and an identifying User-Agent; we only call it when the form is submitted.
 */

const NO_STORE = { "Cache-Control": "no-store" } as const;

export const maxDuration = 15;

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body must be JSON." }, { status: 400, headers: NO_STORE });
  }

  const q = cleanPlaceQuery((body as { q?: unknown } | null)?.q);
  if (!q) {
    return NextResponse.json({ error: "q must be a place name of at least 2 characters." }, { status: 400, headers: NO_STORE });
  }

  const params = new URLSearchParams({ q, format: "json", limit: "5", "accept-language": "en" });

  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
      headers: { "User-Agent": "MindEase/1.0 (Cosmo Hacks 2026 student project)" },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      return NextResponse.json({ error: "The place search service is unavailable." }, { status: 502, headers: NO_STORE });
    }
    const results = parseNominatim(await response.json());
    return NextResponse.json({ results }, { headers: NO_STORE });
  } catch {
    return NextResponse.json({ error: "The place search service did not respond." }, { status: 502, headers: NO_STORE });
  }
}
