import type { Resource, FilterState } from "./types";
import { DEFAULT_FILTER_STATE, INSURANCE_TYPES, SPECIAL_POPULATIONS } from "./types";
import { SUPPORTED_LANGUAGES } from "./i18n/translations";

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

    // Language filter. Hides only resources that state languages and none match; a source that
    // says nothing stays visible (the card shows "not stated") and ranks below stated matches.
    if (filters.languages.length > 0 && resource.languages.length > 0) {
      const hasLanguage = filters.languages.some((fl) =>
        resource.languages.some((rl) => rl.startsWith(fl.split("-")[0]) || fl.startsWith(rl.split("-")[0]))
      );
      if (!hasLanguage) return false;
    }

    // Insurance filter. Same rule: only a stated mismatch hides a resource.
    if (filters.insurance.length > 0 && resource.acceptsInsurance.length > 0) {
      const accepted = resource.acceptsInsurance;
      const hasInsurance = filters.insurance.some((i) => accepted.includes(i));
      // Sliding scale and free both work for uninsured people
      const hasSlidingForUninsured = filters.insurance.includes("uninsured") &&
        (accepted.includes("sliding-scale") || accepted.includes("free"));
      if (!hasInsurance && !hasSlidingForUninsured) return false;
    }

    // Virtual only: needs a stated yes. We never claim telehealth the source did not state.
    if (filters.virtualOnly && resource.virtual !== true) {
      return false;
    }

    // Accepting new only: hides only providers known to be full. Unknown stays visible
    // (the card says availability is unconfirmed) so the filter can't empty the list.
    if (filters.acceptingNewOnly && resource.acceptingNew === false) {
      return false;
    }

    // Cost range filter. Only a stated price can fall outside the range; unknown stays visible.
    if (filters.costRange) {
      let minCost: number | null = null;
      if (resource.type === "counselor") {
        minCost = resource.costRange?.min ?? null;
      } else if (resource.type === "telehealth") {
        minCost = resource.costPerSession ?? null;
      } else if (resource.acceptsInsurance.includes("free")) {
        minCost = 0;
      }
      if (minCost !== null && (minCost < filters.costRange.min || minCost > filters.costRange.max)) {
        return false;
      }
    }

    // Special populations (only crisis lines state these)
    if (filters.specialPopulations.length > 0 && resource.type === "crisis-line") {
      const hasSpecialPop = filters.specialPopulations.some((sp) => resource.specialPopulations.includes(sp));
      if (!hasSpecialPop) return false;
    }

    // Text query: every word must appear somewhere in the record. Crisis lines are exempt so a
    // search can never hide them.
    if (filters.query.trim() && resource.type !== "crisis-line") {
      const searchable = [
        resource.name,
        resource.description,
        resource.address,
        resource.city,
        resource.state,
        ...resource.languages,
        ...resource.acceptsInsurance,
        ...(resource.type === "counselor" ? resource.specialties : []),
        ...(resource.type === "clinic" ? resource.services : []),
        ...(resource.type === "peer-group" ? resource.topics : []),
      ].join(" ").toLowerCase();
      const words = filters.query.toLowerCase().split(/\s+/).filter(Boolean);
      if (!words.every((w) => searchable.includes(w))) return false;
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
      // Phone/text lines have no location; they are never "too far".
      const distanceKm = resource.nationwide
        ? 0
        : haversineKm(userLat, userLon, resource.latitude, resource.longitude);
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


function stringList<T extends string>(value: unknown, allowed: readonly T[]): T[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is T => typeof v === "string" && (allowed as readonly string[]).includes(v));
}

/**
 * Turn untrusted JSON (from a query string) into a valid FilterState. Anything missing or of
 * the wrong shape falls back to the default, so a bad request can't crash the filters.
 */
export function sanitizeFilters(raw: unknown): FilterState {
  const input = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  const types = stringList(input.types, DEFAULT_FILTER_STATE.types);

  const maxDistance = typeof input.maxDistanceKm === "number" && input.maxDistanceKm > 0
    ? Math.min(input.maxDistanceKm, 200)
    : DEFAULT_FILTER_STATE.maxDistanceKm;

  const cost = input.costRange as { min?: unknown; max?: unknown } | null | undefined;
  const costRange = cost && typeof cost.min === "number" && typeof cost.max === "number"
    ? { min: cost.min, max: cost.max }
    : null;

  return {
    types: types.length > 0 ? types : DEFAULT_FILTER_STATE.types,
    languages: stringList(input.languages, SUPPORTED_LANGUAGES),
    insurance: stringList(input.insurance, INSURANCE_TYPES),
    virtualOnly: input.virtualOnly === true,
    acceptingNewOnly: input.acceptingNewOnly === true,
    maxDistanceKm: maxDistance,
    costRange,
    specialPopulations: stringList(input.specialPopulations, SPECIAL_POPULATIONS),
    query: typeof input.query === "string" ? input.query.slice(0, 200) : "",
  };
}