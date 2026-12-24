import type {
  Resource,
  FilterState,
  SearchParams,
  CrisisRiskLevel,
} from "./types";
import { filterResources, withDistance, paginate } from "./filters";
import { rankResources, getScoreBreakdown } from "./rules/scoring";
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

  // Apply all other filters. In crisis mode two things change so help can't be filtered away:
  // crisis lines skip every filter (a language or type choice must not hide 988), and the query,
  // which is someone describing how they feel rather than search keywords, no longer narrows
  // the rest (it still feeds ranking below).
  const filtered = crisisMode
    ? [
        ...withDist.filter((r) => r.type === "crisis-line"),
        ...filterResources(
          withDist.filter((r) => r.type !== "crisis-line"),
          { ...params.filters, query: "" }
        ),
      ]
    : filterResources(withDist, params.filters);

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
  const crisisMode = ["imminent", "high"].includes(assessCrisisRisk(params.filters.query));
  const breakdown = getScoreBreakdown(resource, params.filters, crisisMode);

  return breakdown
    .filter((b) => b.weightedScore > 0)
    .sort((a, b) => b.weightedScore - a.weightedScore)
    .map((b) => `${b.rule}: ${(b.weightedScore * 100).toFixed(0)}% of the ranking`);
}

// Re-export types for convenience
export type { SearchParams, FilterState, CrisisRiskLevel } from "./types";
export { DEFAULT_FILTER_STATE, DEFAULT_SEARCH_PARAMS } from "./types";