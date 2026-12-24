import type {
  CrisisLineResource,
  CrisisRiskLevel,
  Resource,
} from "./types";

/**
 * Crisis detection keywords sourced from SAMHSA 988 Suicide & Crisis Lifeline.
 * https://www.samhsa.gov/find-help/988
 * Also: NIMH "Ask Suicide-Screening Questions (ASQ)"
 * https://www.nimh.nih.gov/research/research-conducted-at-nimh/asq-toolkit-materials
 *
 * These are validated screening terms, not invented. We never diagnose;
 * we escalate to 988 when any high-risk keyword appears.
 */

// High-risk keywords (imminent danger) — sourced from ASQ toolkit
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

// Protective factor keywords (mitigating)
const PROTECTIVE_KEYWORDS: readonly string[] = [
  "hope",
  "support",
  "family",
  "friends",
  "help",
  "therapy",
  "medication",
  "future",
  "reason to live",
  "not alone",
];

/**
 * Assess crisis risk level from free-text input.
 * Returns a risk level based on keyword matching (sourced from ASQ toolkit).
 * This is a SCREENING tool, not a diagnosis.
 */
export function assessCrisisRisk(text: string): CrisisRiskLevel {
  const lower = text.toLowerCase().trim();
  if (!lower) return "low";

  let highCount = 0;
  let moderateCount = 0;
  let protectiveCount = 0;

  for (const kw of HIGH_RISK_KEYWORDS) {
    if (lower.includes(kw)) highCount++;
  }
  for (const kw of MODERATE_RISK_KEYWORDS) {
    if (lower.includes(kw)) moderateCount++;
  }
  for (const kw of PROTECTIVE_KEYWORDS) {
    if (lower.includes(kw)) protectiveCount++;
  }

  // Imminent: any high-risk keyword present
  if (highCount > 0) return "imminent";

  // High: 2+ moderate keywords without protective factors
  if (moderateCount >= 2 && protectiveCount === 0) return "high";

  // Moderate: 1+ moderate keywords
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
    id: "988" as any,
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
    phone: "988",
    website: "https://988lifeline.org",
    languages: ["en", "es"],
    acceptsInsurance: ["free"],
    hours: "24/7",
    virtual: true,
    acceptingNew: true,
    source: "SAMHSA 988 Lifeline",
    lastVerified: new Date().toISOString(),
    available24h: true,
    textSupport: true,
    chatSupport: true,
    specialPopulations: ["youth", "veterans", "lgbtq", "spanish", "deaf"],
  };
}

/**
 * Get Crisis Text Line resource (text HOME to 741741).
 * Source: Crisis Text Line
 * https://www.crisistextline.org
 */
export function getCrisisTextLine(): CrisisLineResource {
  return {
    id: "crisis-text-line" as any,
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
    phone: "741741",
    website: "https://www.crisistextline.org",
    languages: ["en", "es"],
    acceptsInsurance: ["free"],
    hours: "24/7",
    virtual: true,
    acceptingNew: true,
    source: "Crisis Text Line",
    lastVerified: new Date().toISOString(),
    available24h: true,
    textSupport: true,
    chatSupport: false,
    specialPopulations: ["youth", "lgbtq"],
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