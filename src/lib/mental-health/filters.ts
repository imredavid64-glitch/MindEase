import type { Resource, FilterState, SearchParams } from "./types";

/**
 * Filter resources by applying all filter criteria.
 * Pure function — no network, no side effects.
 */
export function filterResources(resources: Resource[], filters: FilterState): Resource[] {
  return resources.filter((resource) => {
    // Type filter
    if (filters.types.length > 0 && !filters.types.includes(resource.type)) {
      return false;
    }

    // Language filter
    if (filters.languages.length > 0) {
      const hasLanguage = filters.languages.some((fl) =>
        resource.languages.some((rl) => rl.startsWith(fl.split("-")[0]) || fl.startsWith(rl.split("-")[0]))
      );
      if (!hasLanguage) return false;
    }

    // Insurance filter
    if (filters.insurance.length > 0) {
      const accepted = resource.acceptsInsurance;
      const hasInsurance = filters.insurance.some((i) => accepted.includes(i));
      // Sliding scale counts for uninsured
      const hasSlidingForUninsured = filters.insurance.includes("uninsured") &&
        (accepted.includes("sliding-scale") || accepted.includes("free"));
      if (!hasInsurance && !hasSlidingForUninsured) return false;
    }

    // Virtual only
    if (filters.virtualOnly && !resource.virtual) {
      return false;
    }

    // Accepting new only
    if (filters.acceptingNewOnly && !resource.acceptingNew) {
      return false;
    }

    // Cost range filter
    if (filters.costRange) {
      let minCost: number | null = null;
      if (resource.type === "counselor" && "costRange" in resource) {
        minCost = (resource as any).costRange?.min ?? null;
      } else if (resource.type === "telehealth") {
        minCost = (resource as any).costPerSession ?? null;
      } else if (resource.acceptsInsurance.includes("free")) {
        minCost = 0;
      }
      if (minCost !== null && (minCost < filters.costRange.min || minCost > filters.costRange.max)) {
        return false;
      }
    }

    // Special populations
    if (filters.specialPopulations.length > 0 && resource.type === "crisis-line") {
      const crisisResource = resource as any;
      const hasSpecialPop = filters.specialPopulations.some((sp) =>
        crisisResource.specialPopulations?.includes(sp)
      );
      if (!hasSpecialPop) return false;
    }

    // Text query search
    if (filters.query.trim()) {
      const q = filters.query.toLowerCase();
      const searchable = [
        resource.name,
        resource.description,
        resource.address,
        resource.city,
        resource.state,
        ...resource.languages,
        ...resource.acceptsInsurance,
        ...(resource.type === "counselor" ? (resource as any).specialties : []),
        ...(resource.type === "clinic" ? (resource as any).services : []),
        ...(resource.type === "peer-group" ? (resource as any).topics : []),
      ].join(" ").toLowerCase();
      if (!searchable.includes(q)) return false;
    }

    return true;
  });
}

/**
 * Apply distance filter and attach distance to resources.
 */
export function withDistance(
  resources: Resource[],
  userLat: number,
  userLon: number,
  maxDistanceKm: number
): Array<Resource & { distanceKm: number }> {
  return resources
    .map((resource) => {
      const distanceKm = haversineKm(userLat, userLon, resource.latitude, resource.longitude);
      return { ...resource, distanceKm };
    })
    .filter((r) => r.distanceKm <= maxDistanceKm);
}

/**
 * Haversine distance between two lat/lon points in kilometers.
 */
export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Paginate filtered results.
 */
export function paginate<T>(
  items: T[],
  offset: number,
  limit: number
): { items: T[]; total: number; hasMore: boolean } {
  const start = Math.max(0, offset);
  const end = Math.min(items.length, start + limit);
  return {
    items: items.slice(start, end),
    total: items.length,
    hasMore: end < items.length,
  };
}

/**
 * Build SearchParams from URL search params with defaults.
 */
import { DEFAULT_SEARCH_PARAMS, DEFAULT_FILTER_STATE } from "./types";

export function searchParamsFromUrl(searchParams: URLSearchParams): SearchParams {
  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));
  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    throw new Error("lat and lon are required");
  }

  const filters: FilterState = {
    ...DEFAULT_FILTER_STATE,
    types: searchParams.get("types")?.split(",").filter(Boolean) as any || DEFAULT_FILTER_STATE.types,
    languages: searchParams.get("languages")?.split(",").filter(Boolean) as any || [],
    insurance: searchParams.get("insurance")?.split(",").filter(Boolean) as any || [],
    virtualOnly: searchParams.get("virtualOnly") === "true",
    acceptingNewOnly: searchParams.get("acceptingNewOnly") === "true",
    maxDistanceKm: Number(searchParams.get("maxDistanceKm")) || DEFAULT_FILTER_STATE.maxDistanceKm,
    costRange: searchParams.get("costRange")
      ? (() => {
          const [min, max] = searchParams.get("costRange")!.split("-").map(Number);
          return { min, max };
        })()
      : null,
    specialPopulations: searchParams.get("specialPopulations")?.split(",").filter(Boolean) as any || [],
    query: searchParams.get("query") || "",
  };

  return {
    lat,
    lon,
    radiusKm: Number(searchParams.get("radiusKm")) || DEFAULT_SEARCH_PARAMS.radiusKm,
    filters,
    offset: Number(searchParams.get("offset")) || DEFAULT_SEARCH_PARAMS.offset,
    limit: Number(searchParams.get("limit")) || DEFAULT_SEARCH_PARAMS.limit,
    sortBy: (searchParams.get("sortBy") as any) || DEFAULT_SEARCH_PARAMS.sortBy,
    sortOrder: (searchParams.get("sortOrder") as any) || DEFAULT_SEARCH_PARAMS.sortOrder,
  };
}