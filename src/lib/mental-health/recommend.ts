import type {
  Resource,
  FilterState,
  SearchParams,
  CrisisRiskLevel,
} from "./types";
import { filterResources, withDistance, paginate, searchParamsFromUrl } from "./filters";
import { rankResources } from "./rules/scoring";
import { assessCrisisRisk, getAllCrisisResources } from "./crisis";
import { DEFAULT_FILTER_STATE, DEFAULT_SEARCH_PARAMS } from "./types";

/**
 * Main recommendation engine — pure function, no network I/O.
 * Takes a set of resources and search params, returns filtered, ranked, paginated results.
 */
export interface RecommendationResult {
  resources: Resource[];
  total: number;
  hasMore: boolean;
  isCrisisMode: boolean;
  crisisRisk: CrisisRiskLevel;
  appliedFilters: FilterState;
}

/**
 * Generate recommendations from resources and search parameters.
 * This is the core pure function for the mental health navigator.
 */
export function recommend(
  resources: Resource[],
  params: SearchParams
): RecommendationResult {
  // Detect crisis mode from query
  const crisisRisk = assessCrisisRisk(params.filters.query);
  const crisisMode = crisisRisk === "imminent" || crisisRisk === "high";

  // Always include crisis resources in crisis mode
  let workingResources = resources;
  if (crisisMode) {
    const crisisResources = getAllCrisisResources();
    // Only add crisis resources not already in the list
    const existingIds = new Set(resources.map((r) => r.id));
    const newCrisis = crisisResources.filter((r) => !existingIds.has(r.id));
    workingResources = [...newCrisis, ...resources];
  }

  // Apply distance filter first (attaches distanceKm)
  const withDist = withDistance(
    workingResources,
    params.lat,
    params.lon,
    params.filters.maxDistanceKm
  );

  // Apply all other filters
  const filtered = filterResources(withDist, params.filters);

  // Rank by score
  const ranked = rankResources(filtered, params.filters, crisisMode);

  // Paginate
  const { items, total, hasMore } = paginate(ranked, params.offset, params.limit);

  return {
    resources: items,
    total,
    hasMore,
    isCrisisMode: crisisMode,
    crisisRisk,
    appliedFilters: params.filters,
  };
}

/**
 * Build search params from URL search params, then recommend.
 */
export function recommendFromUrl(
  resources: Resource[],
  searchParams: URLSearchParams
): RecommendationResult {
  const params = searchParamsFromUrl(searchParams);
  return recommend(resources, params);
}

/**
 * Get resources for a specific type (for "browse by type" UI).
 */
export function getResourcesByType(
  resources: Resource[],
  type: Resource["type"],
  userLat: number,
  userLon: number,
  maxDistanceKm = 50,
  limit = 20
): Resource[] {
  const filtered = resources.filter((r) => r.type === type);
  const withDist = withDistance(filtered, userLat, userLon, maxDistanceKm);
  const ranked = rankResources(
    withDist,
    { ...DEFAULT_FILTER_STATE, types: [type] },
    false
  );
  return ranked.slice(0, limit);
}

/**
 * Get crisis resources only (for crisis mode UI).
 */
export function getCrisisRecommendations(
  userLat: number,
  userLon: number,
  maxDistanceKm = 50
): Resource[] {
  const crisisResources = getAllCrisisResources();
  const withDist = withDistance(crisisResources, userLat, userLon, maxDistanceKm);
  return withDist;
}

/**
 * Explain why a resource was recommended (for transparency).
 */
export function explainRecommendation(
  resource: Resource,
  params: SearchParams
): string[] {
  const { getScoreBreakdown } = require("./rules/scoring");
  const breakdown = getScoreBreakdown(resource, params.filters, params.filters.query.includes("crisis") || params.filters.query.includes("suicide"));

  return breakdown
    .filter((b: any) => b.weightedScore > 0)
    .sort((a: any, b: any) => b.weightedScore - a.weightedScore)
    .map((b: any) => `${b.rule}: ${(b.weightedScore * 100).toFixed(0)}% (${b.sourceUrl})`);
}

// Re-export types for convenience
export type { SearchParams, FilterState, CrisisRiskLevel } from "./types";
export { DEFAULT_FILTER_STATE, DEFAULT_SEARCH_PARAMS } from "./types";