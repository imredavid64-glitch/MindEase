import type {
  CrisisLineResource,
  CrisisRiskLevel,
  Resource,
  ResourceId,
} from "./types";

/**
 * Date the crisis-line facts below were last checked against the lines' own sites
 * (988lifeline.org/get-help, crisistextline.org). Update when re-checked.
 */
export const CRISIS_LINES_CHECKED = "2026-12-24";

/**
 * Crisis wording detection. This is a short hand-written word list, NOT a validated
 * screening instrument (the NIMH ASQ is a four-question clinical tool, not a keyword list),
 * and it is English only. It will miss people, so it must never be the only path to help:
 * the crisis lines are shown on every page whatever the text says. This function can only
 * ESCALATE what the page emphasises; nothing here ever lowers the level or hides a line.
 * Over-matching ("cutting class") is acceptable, because the cost is showing 988 once too often.
 */

const HIGH_RISK_KEYWORDS: readonly string[] = [
  "suicide",
  "kill myself",
  "want to die",
  "end my life",
  "self-harm",
  "hurt myself",
  "cutting",
  "overdose",
  "no reason to live",
  "better off dead",
  "plan to kill",
  "going to die",
];

// Moderate-risk keywords (concerning but not imminent)
const MODERATE_RISK_KEYWORDS: readonly string[] = [
  "hopeless",
  "worthless",
  "trapped",
  "alone",
  "burden",
  "can't go on",
  "no one cares",
  "giving up",
  "tired of living",
  "want to disappear",
];

/**
 * Assess crisis wording in free text. Not a diagnosis. Escalate-only: positive or
 * "protective" words are deliberately ignored, so "I need help, I feel hopeless and alone"
 * is treated exactly like the same sentence without "help".
 */
export function assessCrisisRisk(text: string): CrisisRiskLevel {
  const lower = text.toLowerCase().trim();
  if (!lower) return "low";

  if (HIGH_RISK_KEYWORDS.some((kw) => lower.includes(kw))) return "imminent";

  const moderateCount = MODERATE_RISK_KEYWORDS.filter((kw) => lower.includes(kw)).length;
  if (moderateCount >= 2) return "high";
  if (moderateCount >= 1) return "moderate";

  return "low";
}

/**
 * Check if text indicates immediate danger requiring 988 escalation.
 */
export function requiresImmediateEscalation(text: string): boolean {
  return assessCrisisRisk(text) === "imminent";
}

/**
 * Get the 988 crisis resource (always available, 24/7).
 * Source: SAMHSA 988 Suicide & Crisis Lifeline
 * https://www.samhsa.gov/find-help/988
 */
export function get988Resource(): CrisisLineResource {
  return {
    id: "988" as ResourceId,
    type: "crisis-line",
    name: "988 Suicide & Crisis Lifeline",
    description:
      "24/7, free, and confidential support for people in distress, prevention and crisis resources for you or your loved ones.",
    address: "National (United States)",
    city: "National",
    state: "US",
    postalCode: "",
    country: "US",
    latitude: 0,
    longitude: 0,
    nationwide: true,
    phone: "988",
    website: "https://988lifeline.org",
    languages: ["en", "es"],
    acceptsInsurance: ["free"],
    hours: "24/7",
    virtual: true,
    acceptingNew: true,
    source: "988 Suicide & Crisis Lifeline",
    sourceUrl: "https://988lifeline.org/get-help/",
    lastVerified: CRISIS_LINES_CHECKED,
    available24h: true,
    textSupport: true,
    chatSupport: true,
    // Veterans: press 1 / text 838255. Spanish: press 2 / text AYUDA to 988. Deaf and hard of
    // hearing: 988 Videophone. The LGBTQ+ youth option (press 3 / text PRIDE) ended 2025-07-17,
    // so it is deliberately not listed. https://988lifeline.org/get-help/
    specialPopulations: ["veterans", "spanish", "deaf"],
  };
}

/**
 * Get Crisis Text Line resource (text HOME to 741741).
 * Source: Crisis Text Line
 * https://www.crisistextline.org
 */
export function getCrisisTextLine(): CrisisLineResource {
  return {
    id: "crisis-text-line" as ResourceId,
    type: "crisis-line",
    name: "Crisis Text Line",
    description:
      "Free, 24/7 crisis support via text. Text HOME to 741741 to connect with a trained crisis counselor.",
    address: "National (United States)",
    city: "National",
    state: "US",
    postalCode: "",
    country: "US",
    latitude: 0,
    longitude: 0,
    nationwide: true,
    phone: "741741",
    website: "https://www.crisistextline.org",
    languages: ["en", "es"],
    acceptsInsurance: ["free"],
    hours: "24/7",
    virtual: true,
    acceptingNew: true,
    source: "Crisis Text Line",
    sourceUrl: "https://www.crisistextline.org/text-us/",
    lastVerified: CRISIS_LINES_CHECKED,
    available24h: true,
    textSupport: true,
    chatSupport: false,
    // Open to anyone in any kind of crisis; it has no youth- or LGBTQ-specific track.
    // Spanish: text AYUDA to 741741.
    specialPopulations: ["spanish"],
  };
}

/**
 * Get all crisis resources (always available regardless of location).
 */
export function getAllCrisisResources(): CrisisLineResource[] {
  return [get988Resource(), getCrisisTextLine()];
}

/**
 * Get crisis resources filtered by language.
 */
export function getCrisisResourcesForLanguage(lang: string): CrisisLineResource[] {
  const base = getAllCrisisResources();
  return base.filter((r) => r.languages.some((l) => l.startsWith(lang.split("-")[0])));
}

/**
 * Sort crisis resources by priority (988 first, then by distance if available).
 */
export function sortCrisisResources(resources: CrisisLineResource[]): CrisisLineResource[] {
  return [...resources].sort((a, b) => {
    // 988 always first
    if (a.name.includes("988")) return -1;
    if (b.name.includes("988")) return 1;
    return a.name.localeCompare(b.name);
  });
}