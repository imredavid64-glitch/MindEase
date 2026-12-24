import { NextResponse } from "next/server";

/**
 * Geocode API - converts address to lat/lon using Nominatim (OpenStreetMap).
 * Source: https://nominatim.org/release-docs/latest/api/Search/
 *
 * Rate limited to 1 req/sec per IP by Nominatim policy.
 * We proxy to avoid CORS and add caching headers.
 */

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");
  const limit = Math.min(Number(searchParams.get("limit")) || 5, 10);

  if (!q || q.trim().length < 2) {
    return NextResponse.json(
      { error: "Query parameter 'q' is required (min 2 characters)" },
      { status: 400 }
    );
  }

  try {
    const params = new URLSearchParams({
      q: q.trim(),
      format: "json",
      limit: String(limit),
      "accept-language": "en",
      addressdetails: "1",
    });

    const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
      headers: {
        "User-Agent": "MindEase/1.0 (cosmohacks2026)",
      },
      // Next.js caches fetch by default; add no-store for dynamic
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Geocoding service unavailable" },
        { status: 502 }
      );
    }

    const data = await response.json();

    // Transform to our format
    const results = data.map((item: any) => ({
      lat: Number.parseFloat(item.lat),
      lon: Number.parseFloat(item.lon),
      displayName: item.display_name,
      address: item.address,
      type: item.type,
      importance: item.importance,
    }));

    return NextResponse.json(
      { results },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to geocode address" },
      { status: 500 }
    );
  }
}