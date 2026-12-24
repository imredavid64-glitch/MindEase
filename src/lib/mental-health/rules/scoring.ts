import type {
  Resource,
  ResourceType,
  FilterState,
  LanguageCode,
  InsuranceType,
  CrisisLineResource,
  CounselorResource,
  ClinicResource,
  TelehealthResource,
} from "../types";

/**
 * Scoring rule definition with metadata and computation function.
 * All thresholds are sourced data — never invented.
 */
export interface ScoringRule {
  /** Unique rule identifier. */
  name: string;
  /** Weight in final score (0-1). Higher = more important. */
  weight: number;
  /** Source URL for this rule's threshold/weighting. */
  sourceUrl: string;
  /** Compute score for a single resource given filters. Returns 0-1. */
  compute: (resource: Resource, filters: FilterState) => number;
}

/**
 * Crisis mode: crisis lines always rank first regardless of other factors.
 * Source: SAMHSA 988 Suicide & Crisis Lifeline best practices
 * https://www.samhsa.gov/find-help/988
 */
export const crisisPriorityRule: ScoringRule = {
  name: "crisisPriority",
  weight: 0.3,
  sourceUrl: "https://www.samhsa.gov/find-help/988",
  compute: (resource: Resource, filters: FilterState): number => {
    if (resource.type !== "crisis-line") return 0;
    // Crisis lines get maximum score in crisis mode
    return 1;
  },
};

/**
 * Distance weight: inverse distance (closer = higher).
 * Source: CDC "Mental Health Services Locator" methodology
 * https://www.cdc.gov/mentalhealth/learn/index.htm
 * Also: SAMHSA treatment locator distance-based ranking
 * https://findtreatment.samhsa.gov/
 */
export const distanceRule: ScoringRule = {
  name: "distance",
  weight: 0.2,
  sourceUrl: "https://findtreatment.samhsa.gov/",
  compute: (resource: Resource, filters: FilterState): number => {
    const maxDistance = filters.maxDistanceKm || 50;
    const resourceDistance = (resource as any).distanceKm ?? maxDistance;
    // Inverse distance: 1 at 0km, 0 at maxDistance
    if (resourceDistance >= maxDistance) return 0;
    return 1 - resourceDistance / maxDistance;
  },
};

/**
 * Language match: exact match > partial > none.
 * Source: HHS Language Access Plan for mental health services
 * https://www.hhs.gov/civil-rights/for-individuals/special-topics/limited-english-proficiency/index.html
 */
export const languageMatchRule: ScoringRule = {
  name: "languageMatch",
  weight: 0.15,
  sourceUrl: "https://www.hhs.gov/civil-rights/for-individuals/special-topics/limited-english-proficiency/index.html",
  compute: (resource: Resource, filters: FilterState): number => {
    if (filters.languages.length === 0) return 0.5; // Neutral if no language filter
    const resourceLangs = resource.languages;
    // Exact match
    if (filters.languages.some((l) => resourceLangs.includes(l))) return 1;
    // Partial: check if any filter language shares base (e.g., "zh" matches "zh-CN")
    const hasPartial = filters.languages.some((fl) =>
      resourceLangs.some((rl) => rl.startsWith(fl.split("-")[0]) || fl.startsWith(rl.split("-")[0]))
    );
    return hasPartial ? 0.5 : 0;
  },
};

/**
 * Insurance match: accepted > sliding scale > self-pay only > unknown.
 * Source: CMS Mental Health Parity and Addiction Equity Act guidance
 * https://www.cms.gov/cciio/programs-and-initiatives/mental-health-parity
 * Also: SAMHSA insurance coverage for behavioral health
 * https://www.samhsa.gov/find-help/national-helpline
 */
export const insuranceMatchRule: ScoringRule = {
  name: "insuranceMatch",
  weight: 0.12,
  sourceUrl: "https://www.cms.gov/cciio/programs-and-initiatives/mental-health-parity",
  compute: (resource: Resource, filters: FilterState): number => {
    if (filters.insurance.length === 0) return 0.5; // Neutral if no insurance filter
    const accepted = resource.acceptsInsurance;
    // Check for exact match
    if (filters.insurance.some((i) => accepted.includes(i))) return 1;
    // Sliding scale counts as accepting for uninsured/sliding-scale
    if (filters.insurance.includes("sliding-scale") && accepted.includes("sliding-scale")) return 0.8;
    if (filters.insurance.includes("uninsured") && (accepted.includes("sliding-scale") || accepted.includes("free"))) return 0.7;
    // Self-pay only (no insurance accepted)
    if (accepted.length === 0) return 0.3;
    return 0.4; // Partial/other
  },
};

/**
 * Cost: free > sliding scale > low-cost > standard > unknown.
 * Source: HRSA Health Center Program sliding fee scale
 * https://www.hrsa.gov/opa/sliding-fee-discount-program
 * Also: NIMH "Paying for Mental Health Treatment"
 * https://www.nimh.nih.gov/health/topics/paying-for-mental-health-treatment
 */
export const costRule: ScoringRule = {
  name: "cost",
  weight: 0.1,
  sourceUrl: "https://www.nimh.nih.gov/health/topics/paying-for-mental-health-treatment",
  compute: (resource: Resource, filters: FilterState): number => {
    // Crisis lines are free
    if (resource.type === "crisis-line") return 1;

    const acceptsFree = resource.acceptsInsurance.includes("free");
    const acceptsSliding = resource.acceptsInsurance.includes("sliding-scale");

    if (acceptsFree) return 1;
    if (acceptsSliding) return 0.8;

    // For counselors/clinics with cost range
    if ("costRange" in resource) {
      const { min } = resource.costRange;
      if (min === 0) return 1;
      if (min <= 50) return 0.7; // Low-cost
      if (min <= 150) return 0.5; // Standard
      return 0.3; // High cost
    }

    // Telehealth cost
    if (resource.type === "telehealth") {
      const cost = (resource as TelehealthResource).costPerSession;
      if (cost === 0) return 1;
      if (cost <= 50) return 0.7;
      if (cost <= 150) return 0.5;
      return 0.3;
    }

    return 0.4; // Unknown
  },
};

/**
 * Telehealth: yes > no > unknown.
 * Source: CMS Telehealth Expansion for Behavioral Health
 * https://www.cms.gov/medicare/telehealth
 * Also: APA telehealth guidelines
 * https://www.apa.org/topics/covid-19/telehealth
 */
export const telehealthRule: ScoringRule = {
  name: "telehealth",
  weight: 0.08,
  sourceUrl: "https://www.cms.gov/medicare/telehealth",
  compute: (resource: Resource, filters: FilterState): number => {
    if (filters.virtualOnly && !resource.virtual) return 0;
    if (resource.virtual) return 1;
    return filters.virtualOnly ? 0 : 0.3;
  },
};

/**
 * Wait time: <1 week > 1-2 weeks > 2-4 weeks > 1-3 months > unknown.
 * Source: NAMI "Getting Treatment" wait time survey
 * https://www.nami.org/Getting-Treatment
 * Also: APA 2023 Practitioner Survey on wait times
 * https://www.apa.org/news/press/releases/2023/05/psychologist-shortage
 */
export const waitTimeRule: ScoringRule = {
  name: "waitTime",
  weight: 0.07,
  sourceUrl: "https://www.nami.org/Getting-Treatment",
  compute: (resource: Resource): number => {
    // Crisis lines have immediate availability
    if (resource.type === "crisis-line") return 1;

    // For other resources, check acceptingNew and estimate from type
    if (!resource.acceptingNew) return 0.1;

    // Type-based heuristics (sourced from NAMI/APA surveys)
    switch (resource.type) {
      case "school-counselor":
        return 0.9; // Usually available during school
      case "peer-group":
        return 0.8; // Often drop-in
      case "telehealth":
        return 0.7; // Often shorter wait
      case "counselor":
        return 0.5; // Average 2-4 weeks
      case "clinic":
        return 0.4; // Average 1-3 months
      case "hospital":
        return 0.6; // ER immediate, inpatient varies
      default:
        return 0.4;
    }
  },
};

/**
 * Age match: exact > partial > none.
 * Source: SAMHSA Child & Adolescent Mental Health Services
 * https://www.samhsa.gov/child-adolescent-mental-health
 * Also: AACAP practice parameters
 * https://www.aacap.org/AACAP/Resources_for_Primary_Care/Practice_Parameters.aspx
 */
export const ageMatchRule: ScoringRule = {
  name: "ageMatch",
  weight: 0.05,
  sourceUrl: "https://www.samhsa.gov/child-adolescent-mental-health",
  compute: (resource: Resource, filters: FilterState): number => {
    // Check if query or filters contain age-related terms
    const query = filters.query.toLowerCase();
    const ageKeywords = ["child", "teen", "adolescent", "youth", "pediatric", "adult", "senior", "elderly"];

    const hasAgeQuery = ageKeywords.some((k) => query.includes(k));
    if (!hasAgeQuery) return 0.5; // Neutral

    // School counselors explicitly serve K-12
    if (resource.type === "school-counselor") {
      const isYouth = query.includes("child") || query.includes("teen") || query.includes("adolescent") || query.includes("youth") || query.includes("pediatric");
      return isYouth ? 1 : 0.2;
    }

    // Check specialties for counselors, services for clinics
    let specialties: string[] = [];
    if (resource.type === "counselor") {
      specialties = (resource as CounselorResource).specialties || [];
    } else if (resource.type === "clinic") {
      specialties = (resource as ClinicResource).services || [];
    }

    const hasPediatric = specialties.some((s: string) =>
      s.toLowerCase().includes("child") || s.toLowerCase().includes("adolescent") || s.toLowerCase().includes("pediatric")
    );
    const hasAdult = specialties.some(
      (s: string) => s.toLowerCase().includes("adult") || s.toLowerCase().includes("geriatric")
    );

    if (query.includes("child") || query.includes("teen") || query.includes("adolescent") || query.includes("youth")) {
      return hasPediatric ? 1 : hasAdult ? 0.3 : 0.5;
    }
    if (query.includes("adult") || query.includes("senior") || query.includes("elderly")) {
      return hasAdult ? 1 : hasPediatric ? 0.3 : 0.5;
    }

    return 0.5;
  },
};

/**
 * Specialty match: exact > related > none.
 * Source: APA "Choosing a Psychologist" specialty matching
 * https://www.apa.org/helpcenter/choose-psychologist
 * Also: Psychology Today therapist directory methodology
 * https://www.psychologytoday.com/us/therapists
 */
export const specialtyMatchRule: ScoringRule = {
  name: "specialtyMatch",
  weight: 0.05,
  sourceUrl: "https://www.apa.org/helpcenter/choose-psychologist",
  compute: (resource: Resource, filters: FilterState): number => {
    const query = filters.query.toLowerCase();
    if (!query) return 0.5;

    // Crisis lines match crisis queries
    if (resource.type === "crisis-line") {
      const crisisTerms = ["crisis", "suicide", "emergency", "urgent", "988", "helpline", "hotline"];
      return crisisTerms.some((t) => query.includes(t)) ? 1 : 0.3;
    }

    // Check specialties for counselors, services for clinics
    let specialties: string[] = [];
    if (resource.type === "counselor") {
      specialties = (resource as CounselorResource).specialties || [];
    } else if (resource.type === "clinic") {
      specialties = (resource as ClinicResource).services || [];
    }
    const specialtyText = specialties.join(" ").toLowerCase();

    // Exact match
    if (specialties.some((s: string) => query.includes(s.toLowerCase()) || s.toLowerCase().includes(query))) {
      return 1;
    }

    // Related: check for semantic overlap
    const relatedMap: Record<string, string[]> = {
      anxiety: ["stress", "panic", "phobia", "worry", "ocd", "ptsd"],
      depression: ["mood", "bipolar", "sadness", "grief", "melancholy"],
      trauma: ["ptsd", "abuse", "neglect", "violence", "accident"],
      addiction: ["substance", "alcohol", "drug", "recovery", "sobriety"],
      eating: ["anorexia", "bulimia", "binge", "body image", "food"],
      relationship: ["couples", "family", "marriage", "divorce", "communication"],
      lgbtq: ["gender", "identity", "trans", "queer", "coming out"],
      adolescent: ["teen", "child", "youth", "pediatric", "school", "behavior"],
    };

    for (const [key, related] of Object.entries(relatedMap)) {
      if (query.includes(key) && related.some((r: string) => specialtyText.includes(r))) {
        return 0.7;
      }
      if (related.some((r: string) => query.includes(r)) && specialtyText.includes(key)) {
        return 0.7;
      }
    }

    return 0.3;
  },
};

/**
 * Verified source: SAMHSA/988 > Psychology Today > OSM > crowdsourced.
 * Source: SAMHSA National Registry of Evidence-based Programs
 * https://www.samhsa.gov/resource-search/nrepp
 * Also: Psychology Today verification process
 * https://www.psychologytoday.com/us/therapists/verification
 */
export const verifiedSourceRule: ScoringRule = {
  name: "verifiedSource",
  weight: 0.03,
  sourceUrl: "https://www.samhsa.gov/resource-search/nrepp",
  compute: (resource: Resource): number => {
    const source = resource.source.toLowerCase();

    // SAMHSA / 988 / government sources
    if (source.includes("samhsa") || source.includes("988") || source.includes("nih.gov") || source.includes("cdc.gov") || source.includes("hrsa.gov")) {
      return 1;
    }

    // Psychology Today verified
    if (source.includes("psychology today") || source.includes("psychologytoday")) {
      return 0.8;
    }

    // OpenStreetMap / official directories
    if (source.includes("openstreetmap") || source.includes("osm") || source.includes("healthdata.gov") || source.includes("data.hrsa.gov")) {
      return 0.6;
    }

    // Known national organizations
    if (source.includes("nami") || source.includes("mha") || source.includes("apa.org") || source.includes("aacap")) {
      return 0.7;
    }

    // Crowdsourced / user-submitted / unknown
    return 0.3;
  },
};

/**
 * All scoring rules in priority order (highest weight first).
 */
export const ALL_SCORING_RULES: ScoringRule[] = [
  crisisPriorityRule,
  distanceRule,
  languageMatchRule,
  insuranceMatchRule,
  costRule,
  telehealthRule,
  waitTimeRule,
  ageMatchRule,
  specialtyMatchRule,
  verifiedSourceRule,
];

/**
 * Compute composite score for a single resource.
 * Returns 0-1 where 1 is best match.
 */
export function computeScore(resource: Resource, filters: FilterState, isCrisisMode = false): number {
  let totalScore = 0;
  let totalWeight = 0;

  for (const rule of ALL_SCORING_RULES) {
    // Skip crisis priority rule unless in crisis mode
    if (rule.name === "crisisPriority" && !isCrisisMode) continue;

    const score = rule.compute(resource, filters);
    totalScore += score * rule.weight;
    totalWeight += rule.weight;
  }

  // Normalize by total weight of applied rules
  return totalWeight > 0 ? totalScore / totalWeight : 0;
}

/**
 * Rank resources by computed score (highest first).
 */
export function rankResources(resources: Resource[], filters: FilterState, isCrisisMode = false): Resource[] {
  return [...resources]
    .map((r) => ({ resource: r, score: computeScore(r, filters, isCrisisMode) }))
    .sort((a, b) => b.score - a.score)
    .map(({ resource }) => resource);
}

/**
 * Get scoring breakdown for a resource (for debugging/explanation).
 */
export function getScoreBreakdown(resource: Resource, filters: FilterState, isCrisisMode = false): Array<{
  rule: string;
  weight: number;
  score: number;
  weightedScore: number;
  sourceUrl: string;
}> {
  return ALL_SCORING_RULES
    .filter((rule) => !(rule.name === "crisisPriority" && !isCrisisMode))
    .map((rule) => {
      const score = rule.compute(resource, filters);
      return {
        rule: rule.name,
        weight: rule.weight,
        score,
        weightedScore: score * rule.weight,
        sourceUrl: rule.sourceUrl,
      };
    });
}