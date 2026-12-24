import { describe, expect, it } from "vitest";
import {
  BASE_TRANSLATIONS,
  LANGUAGE_DIRECTIONS,
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  isSupportedLanguage,
  t,
} from "@/lib/mental-health/i18n/translations";
import { UI_TRANSLATIONS } from "@/lib/mental-health/i18n/ui-strings";
import { getDirection, getMissingTranslations } from "@/lib/mental-health/i18n/utils";

describe("i18n", () => {
  it("supports the seven advertised languages", () => {
    expect([...SUPPORTED_LANGUAGES].sort()).toEqual(["ar", "bn", "en", "es", "hi", "vi", "zh"]);
  });

  it.each(SUPPORTED_LANGUAGES)("has every key in %s", (lang) => {
    expect(getMissingTranslations(lang)).toEqual([]);
  });

  it("only Arabic is right-to-left", () => {
    const rtl = SUPPORTED_LANGUAGES.filter((l) => LANGUAGE_DIRECTIONS[l] === "rtl");
    expect(rtl).toEqual(["ar"]);
    expect(getDirection("ar")).toBe("rtl");
    expect(getDirection("en")).toBe("ltr");
  });

  it("falls back to English text, then to the key, rather than rendering nothing", () => {
    expect(t("app.name", "es")).toBeTruthy();
    expect(t("definitely.not.a.key", "es")).toBe("definitely.not.a.key");
  });

  it("recognises supported codes only", () => {
    expect(isSupportedLanguage("vi")).toBe(true);
    expect(isSupportedLanguage("fr")).toBe(false);
  });

  it("has no empty strings", () => {
    const empty = Object.entries(TRANSLATIONS).flatMap(([key, row]) =>
      SUPPORTED_LANGUAGES.filter((l) => !row[l]?.trim()).map((l) => `${key}:${l}`)
    );
    expect(empty).toEqual([]);
  });

  it("does not define a key in both the base and the UI strings", () => {
    const overlap = Object.keys(UI_TRANSLATIONS).filter((k) => k in BASE_TRANSLATIONS);
    expect(overlap).toEqual([]);
    expect(Object.keys(TRANSLATIONS)).toHaveLength(
      Object.keys(BASE_TRANSLATIONS).length + Object.keys(UI_TRANSLATIONS).length
    );
  });

  it("keeps the same {placeholders} in every language", () => {
    const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(",");
    const mismatched = Object.entries(TRANSLATIONS).flatMap(([key, row]) =>
      SUPPORTED_LANGUAGES.filter((l) => placeholders(row[l]) !== placeholders(row.en)).map((l) => `${key}:${l}`)
    );
    expect(mismatched).toEqual([]);
  });

  it("never translates the phone numbers away", () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      expect(t("crisis.banner.call", lang)).toContain("988");
      expect(t("crisis.banner.text", lang)).toContain("741741");
      expect(t("crisis.page.call", lang)).toContain("988");
      expect(t("crisis.page.text", lang)).toContain("741741");
    }
  });

  it("tells people outside the US where to look, in every language", () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      expect(t("crisis.banner.usOnly", lang)).toContain("findahelpline.com");
    }
  });

  it("no longer claims data sources the app does not use", () => {
    const text = Object.values(TRANSLATIONS)
      .flatMap((row) => Object.values(row))
      .join("\n");
    for (const claim of ["SAMHSA", "Psychology Today", "HRSA", "NAMI"]) {
      expect(text).not.toContain(claim);
    }
  });
});
