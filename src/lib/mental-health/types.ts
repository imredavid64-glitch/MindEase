/** Branded ID types for type-safe entity references. */
export type ResourceId = string & { readonly __brand: unique symbol };
export type CrisisResourceId = string & { readonly __brand: unique symbol };
export type MoodEntryId = string & { readonly __brand: unique symbol };

/** Resource type discriminant for discriminated unions. */
export type ResourceType =
  | "crisis-line"
  | "counselor"
  | "clinic"
  | "peer-group"
  | "hospital"
  | "school-counselor"
  | "telehealth";

/** ISO 639-1 language codes supported by the app (single definition lives with the translations). */
import type { LanguageCode } from "./i18n/translations";
export type { LanguageCode };

/** Insurance type for filtering providers. */
export type InsuranceType =
  | "medicaid"
  | "medicare"
  | "private"
  | "uninsured"
  | "sliding-scale"
  | "free";

/** Base resource interface shared by all resource types. */
export interface BaseResource {
  id: ResourceId;
  type: ResourceType;
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  latitude: number;
  longitude: number;
  phone: string;
  website?: string;
  email?: string;
  languages: LanguageCode[];
  acceptsInsurance: InsuranceType[];
  /** Hours in local time, e.g., "Mon-Fri 9:00-17:00". */
  hours: string;
  /** Whether the resource offers virtual/remote sessions. */
  virtual: boolean;
  /** Whether the resource is currently accepting new patients/clients. */
  acceptingNew: boolean;
  /** Source of this data for attribution. */
  source: string;
  /** Last verified timestamp (ISO 8601). */
  lastVerified: string;
}

/** Crisis line specific fields. */
export interface CrisisLineResource extends BaseResource {
  type: "crisis-line";
  /** 24/7 availability. */
  available24h: true;
  /** Text/SMS support available. */
  textSupport: boolean;
  /** Chat support available. */
  chatSupport: boolean;
  /** Special populations served. */
  specialPopulations: ("youth" | "veterans" | "lgbtq" | "spanish" | "deaf")[];
}

/** Counselor/therapist specific fields. */
export interface CounselorResource extends BaseResource {
  type: "counselor";
  credentials: string[];
  specialties: string[];
  /** Session cost range in USD. */
  costRange: { min: number; max: number };
  /** Offers sliding scale. */
  slidingScale: boolean;
}

/** Clinic specific fields. */
export interface ClinicResource extends BaseResource {
  type: "clinic";
  /** Services offered. */
  services: ("therapy" | "psychiatry" | "crisis" | "groups" | "testing")[];
  /** Walk-in availability. */
  walkIn: boolean;
}

/** Peer support group specific fields. */
export interface PeerGroupResource extends BaseResource {
  type: "peer-group";
  /** Meeting frequency. */
  frequency: "weekly" | "biweekly" | "monthly";
  /** Group focus/topics. */
  topics: string[];
  /** Facilitator type. */
  facilitator: "peer" | "professional" | "mixed";
  /** Maximum group size. */
  maxSize?: number;
}

/** Hospital/ER specific fields. */
export interface HospitalResource extends BaseResource {
  type: "hospital";
  /** Has psychiatric emergency services. */
  psychER: boolean;
  /** Inpatient psychiatric beds available. */
  inpatientBeds: boolean;
}

/** School counselor specific fields. */
export interface SchoolCounselorResource extends BaseResource {
  type: "school-counselor";
  /** School/district name. */
  schoolDistrict: string;
  /** Grades served. */
  grades: ("K-5" | "6-8" | "9-12")[];
  /** Available during school hours only. */
  schoolHoursOnly: true;
}

/** Telehealth provider specific fields. */
export interface TelehealthResource extends BaseResource {
  type: "telehealth";
  /** Platform used. */
  platform: string;
  /** States licensed in. */
  licensedStates: string[];
  /** Session cost in USD. */
  costPerSession: number;
}

/** Discriminated union of all resource types. */
export type Resource =
  | CrisisLineResource
  | CounselorResource
  | ClinicResource
  | PeerGroupResource
  | HospitalResource
  | SchoolCounselorResource
  | TelehealthResource;

/** Crisis-specific resource with additional urgency metadata. */
export interface CrisisResource {
  id: CrisisResourceId;
  resource: Resource;
  /** Distance from user in kilometers. */
  distanceKm: number;
  /** Estimated response time in minutes. */
  responseTimeMin: number;
  /** Current availability status. */
  status: "available" | "busy" | "limited" | "unknown";
  /** Priority order for display (lower = higher priority). */
  priority: number;
}

/** Filter state for resource search. */
export interface FilterState {
  /** Selected resource types to include. */
  types: ResourceType[];
  /** Language filter. */
  languages: LanguageCode[];
  /** Insurance filter. */
  insurance: InsuranceType[];
  /** Virtual only. */
  virtualOnly: boolean;
  /** Accepting new patients only. */
  acceptingNewOnly: boolean;
  /** Maximum distance in kilometers. */
  maxDistanceKm: number;
  /** Cost range filter (USD per session). */
  costRange: { min: number; max: number } | null;
  /** Special populations. */
  specialPopulations: ("youth" | "veterans" | "lgbtq" | "spanish" | "deaf")[];
  /** Search query text. */
  query: string;
}

/** Search parameters for API requests. */
export interface SearchParams {
  /** User's latitude. */
  lat: number;
  /** User's longitude. */
  lon: number;
  /** Search radius in kilometers. */
  radiusKm: number;
  /** Filter state. */
  filters: FilterState;
  /** Pagination offset. */
  offset: number;
  /** Pagination limit. */
  limit: number;
  /** Sort field. */
  sortBy: "distance" | "priority" | "name" | "rating";
  /** Sort direction. */
  sortOrder: "asc" | "desc";
}

/** Mood entry for tracking. */
export interface MoodEntry {
  id: MoodEntryId;
  /** ISO 8601 date string (YYYY-MM-DD). */
  date: string;
  /** Mood rating 1-10. */
  rating: number;
  /** Optional notes. */
  notes?: string;
  /** Tags for categorization. */
  tags: string[];
  /** ISO 8601 timestamp when created. */
  createdAt: string;
  /** ISO 8601 timestamp when updated. */
  updatedAt: string;
}

/** Resource type display metadata. */
export const RESOURCE_TYPE_META: Record<
  ResourceType,
  { label: string; icon: string; description: string; color: string }
> = {
  "crisis-line": {
    label: "Crisis Line",
    icon: "📞",
    description: "24/7 phone, text, or chat support",
    color: "#EF4444",
  },
  counselor: {
    label: "Counselor/Therapist",
    icon: "🧠",
    description: "Licensed mental health professionals",
    color: "#8B5CF6",
  },
  clinic: {
    label: "Clinic",
    icon: "🏥",
    description: "Mental health clinics with multiple services",
    color: "#06B6D4",
  },
  "peer-group": {
    label: "Peer Support Group",
    icon: "🤝",
    description: "Community-led support groups",
    color: "#22C55E",
  },
  hospital: {
    label: "Hospital / ER",
    icon: "🚑",
    description: "Emergency psychiatric services",
    color: "#F97316",
  },
  "school-counselor": {
    label: "School Counselor",
    icon: "🏫",
    description: "School-based mental health support",
    color: "#EAB308",
  },
  telehealth: {
    label: "Telehealth",
    icon: "💻",
    description: "Virtual therapy and psychiatry",
    color: "#6366F1",
  },
} as const;

/** Risk levels for crisis assessment. */
export type CrisisRiskLevel = "low" | "moderate" | "high" | "imminent";

export const CRISIS_RISK_LEVELS: readonly CrisisRiskLevel[] = [
  "low",
  "moderate",
  "high",
  "imminent",
] as const;

/** Default filter state. */
export const DEFAULT_FILTER_STATE: FilterState = {
  types: [
    "crisis-line",
    "counselor",
    "clinic",
    "peer-group",
    "hospital",
    "school-counselor",
    "telehealth",
  ],
  languages: [],
  insurance: [],
  virtualOnly: false,
  acceptingNewOnly: false,
  maxDistanceKm: 50,
  costRange: null,
  specialPopulations: [],
  query: "",
};

/** Default search parameters. */
export const DEFAULT_SEARCH_PARAMS: Omit<SearchParams, "lat" | "lon"> = {
  radiusKm: 50,
  filters: DEFAULT_FILTER_STATE,
  offset: 0,
  limit: 20,
  sortBy: "distance",
  sortOrder: "asc",
};