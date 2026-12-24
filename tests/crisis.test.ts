import { describe, expect, it } from "vitest";
import {
  assessCrisisRisk,
  getAllCrisisResources,
  get988Resource,
  getCrisisTextLine,
  requiresImmediateEscalation,
} from "@/lib/mental-health/crisis";

describe("assessCrisisRisk", () => {
  it("is low for empty or neutral text", () => {
    expect(assessCrisisRisk("")).toBe("low");
    expect(assessCrisisRisk("   ")).toBe("low");
    expect(assessCrisisRisk("looking for a therapist near me")).toBe("low");
  });

  it("is imminent for a high-risk phrase, in any case", () => {
    expect(assessCrisisRisk("I want to DIE")).toBe("imminent");
    expect(assessCrisisRisk("thinking about suicide")).toBe("imminent");
    expect(requiresImmediateEscalation("I might hurt myself")).toBe(true);
  });

  it("is moderate for one concerning word and high for two", () => {
    expect(assessCrisisRisk("I feel so alone")).toBe("moderate");
    expect(assessCrisisRisk("I feel hopeless and alone")).toBe("high");
  });

  it("is escalate-only: reassuring words never lower the level", () => {
    expect(assessCrisisRisk("I feel hopeless and alone but I have support and I am safe")).toBe("high");
    expect(assessCrisisRisk("I want to die, but I am getting help")).toBe("imminent");
  });
});

describe("crisis line facts", () => {
  it("988 is a nationwide, 24/7, free line", () => {
    const r = get988Resource();
    expect(r.phone).toBe("988");
    expect(r.nationwide).toBe(true);
    expect(r.hours).toBe("24/7");
    expect(r.acceptsInsurance).toContain("free");
    expect(r.sourceUrl).toMatch(/^https:\/\/988lifeline\.org\//);
  });

  it("does not list the LGBTQ+ line that 988 ended in July 2025", () => {
    expect(get988Resource().specialPopulations).not.toContain("lgbtq");
    expect(getCrisisTextLine().specialPopulations).not.toContain("lgbtq");
  });

  it("Crisis Text Line is reached by texting 741741", () => {
    const r = getCrisisTextLine();
    expect(r.phone).toBe("741741");
    expect(r.description).toContain("HOME to 741741");
    expect(r.nationwide).toBe(true);
  });

  it("every crisis line carries a source and a verification date", () => {
    for (const r of getAllCrisisResources()) {
      expect(r.sourceUrl).toBeTruthy();
      expect(r.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
