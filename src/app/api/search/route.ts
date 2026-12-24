import { NextResponse } from "next/server";
import { fetchAllResources } from "@/lib/mental-health/data/client";
import { recommendFromUrl } from "@/lib/mental-health/recommend";

/**
 * Search API - finds mental health resources near a location.
 * Uses pure logic layer for filtering, ranking, and pagination.
 *
 * Query params: lat, lon, radiusKm, filters (JSON), offset, limit, sortBy, sortOrder
 */

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);

  // Required params
  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));

  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    return NextResponse.json(
      { error: "lat and lon are required" },
      { status: 400 }
    );
  }

  // Optional params with defaults
  const radiusKm = Math.min(Number(searchParams.get("radiusKm")) || 50, 200);
  const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);
  const limit = Math.min(Number(searchParams.get("limit")) || 20, 50);
  const sortBy = (searchParams.get("sortBy") as "distance" | "priority" | "name" | "rating") || "distance";
  const sortOrder = (searchParams.get("sortOrder") as "asc" | "desc") || "asc";

  // Parse filters if provided
  let filters;
  try {
    const filtersParam = searchParams.get("filters");
    filters = filtersParam ? JSON.parse(filtersParam) : undefined;
  } catch {
    return NextResponse.json(
      { error: "Invalid filters JSON" },
      { status: 400 }
    );
  }

  try {
    // Fetch resources from all sources
    const resources = await fetchAllResources(lat, lon, radiusKm);

    // Build search params for recommendation engine
    const urlParams = new URLSearchParams();
    urlParams.set("lat", String(lat));
    urlParams.set("lon", String(lon));
    urlParams.set("radiusKm", String(radiusKm));
    urlParams.set("offset", String(offset));
    urlParams.set("limit", String(limit));
    urlParams.set("sortBy", sortBy);
    urlParams.set("sortOrder", sortOrder);
    if (filters) {
      urlParams.set("filters", JSON.stringify(filters));
    }

    // Run recommendation engine
    const result = recommendFromUrl(resources, urlParams);

    return NextResponse.json(
      {
        resources: result.resources,
        total: result.total,
        hasMore: result.hasMore,
        isCrisisMode: result.isCrisisMode,
        crisisRisk: result.crisisRisk,
        appliedFilters: result.appliedFilters,
        searchParams: { lat, lon, radiusKm, offset, limit, sortBy, sortOrder },
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Failed to search resources" },
      { status: 500 }
    );
  }
}