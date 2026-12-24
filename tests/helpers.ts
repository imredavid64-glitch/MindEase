import type { CounselorResource, ResourceId, SearchParams } from "@/lib/mental-health/types";
import { DEFAULT_SEARCH_PARAMS } from "@/lib/mental-health/types";

/** A counselor with every "unknown" field left unknown, the way a sparse OSM record looks. */
export function counselor(overrides: Partial<CounselorResource> = {}): CounselorResource {
  return {
    id: "test-1" as ResourceId,
    type: "counselor",
    name: "Test Counselor",
    description: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
    latitude: 40.0,
    longitude: -74.0,
    phone: "",
    languages: [],
    acceptsInsurance: [],
    hours: null,
    virtual: null,
    acceptingNew: null,
    source: "OpenStreetMap",
    lastVerified: null,
    credentials: [],
    specialties: [],
    ...overrides,
  };
}

/** Search params centred on the default fixture location. */
export function params(overrides: Partial<SearchParams> = {}): SearchParams {
  return { ...DEFAULT_SEARCH_PARAMS, lat: 40.0, lon: -74.0, ...overrides };
}
