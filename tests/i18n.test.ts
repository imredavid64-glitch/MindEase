import { describe, expect, it } from "vitest";
import { LANGUAGE_DIRECTIONS, SUPPORTED_LANGUAGES, isSupportedLanguage, t } from "@/lib/mental-health/i18n/translations";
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
});
