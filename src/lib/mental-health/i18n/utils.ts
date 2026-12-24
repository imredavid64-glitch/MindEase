import type { LanguageCode } from "../types";
import {
  TRANSLATIONS,
  t,
  SUPPORTED_LANGUAGES,
  LANGUAGE_NAMES,
  LANGUAGE_DIRECTIONS,
  isSupportedLanguage,
} from "./translations";

// Pages import the translator and language type from here.
export { t };
export type { LanguageCode };

/**
 * i18n utilities for client and server components.
 *
 * Design principles:
 * - Glossary-locked: Core terms (crisis, mental health, etc.) use fixed translations
 * - LLM only translates user-facing copy that we've pre-validated
 * - Never use LLM to generate crisis/safety content
 * - Direction-aware (RTL support for Arabic)
 */

/**
 * Glossary of fixed terms that must not be re-translated.
 * These are validated by native speakers and locked.
 */
export const GLOSSARY: Record<string, Record<LanguageCode, string>> = {
  "crisis": {
    en: "crisis",
    es: "crisis",
    zh: "危机",
    vi: "khủng hoảng",
    ar: "أزمة",
    hi: "संकट",
    bn: "সংকট",
  },
  "mental health": {
    en: "mental health",
    es: "salud mental",
    zh: "心理健康",
    vi: "sức khỏe tâm thần",
    ar: "الصحة النفسية",
    hi: "मानसिक स्वास्थ्य",
    bn: "মানসিক স্বাস্থ্য",
  },
  "therapy": {
    en: "therapy",
    es: "terapia",
    zh: "治疗",
    vi: "trị liệu",
    ar: "العلاج",
    hi: "थेरेपी",
    bn: "থেরাপি",
  },
  "counselor": {
    en: "counselor",
    es: "consejero",
    zh: "咨询师",
    vi: "tư vấn viên",
    ar: "مستشار",
    hi: "परामर्शदाता",
    bn: "কাউন্সেলর",
  },
  "988": {
    en: "988",
    es: "988",
    zh: "988",
    vi: "988",
    ar: "988",
    hi: "988",
    bn: "988",
  },
  "suicide": {
    en: "suicide",
    es: "suicidio",
    zh: "自杀",
    vi: "tự tử",
    ar: "انتحار",
    hi: "आत्महत्या",
    bn: "আত্মহত্যা",
  },
  "emergency": {
    en: "emergency",
    es: "emergencia",
    zh: "紧急情况",
    vi: "khẩn cấp",
    ar: "طوارئ",
    hi: "आपातकाल",
    bn: "জরুরি অবস্থা",
  },
};

/**
 * Get glossary term for a language.
 */
export function glossary(term: string, lang: LanguageCode = "en"): string {
  const entry = GLOSSARY[term.toLowerCase()];
  if (!entry) return term;
  return entry[lang] || entry.en || term;
}

/**
 * Browser-safe language detection.
 * Returns the best-matching supported language.
 */
export function detectLanguage(): LanguageCode {
  if (typeof navigator === "undefined") return "en";

  const browserLangs = navigator.languages || [navigator.language];

  for (const bl of browserLangs) {
    const base = bl.split("-")[0].toLowerCase() as LanguageCode;
    if (isSupportedLanguage(base)) return base;

    // Check full code (e.g., zh-CN -> zh)
    if (isSupportedLanguage(bl as LanguageCode)) return bl as LanguageCode;
  }

  return "en";
}

/**
 * Get language direction for RTL support.
 */
export function getDirection(lang: LanguageCode): "ltr" | "rtl" {
  return LANGUAGE_DIRECTIONS[lang] || "ltr";
}

/**
 * Get language display name.
 */
export function getLanguageName(lang: LanguageCode): string {
  return LANGUAGE_NAMES[lang] || lang;
}

/**
 * Get all supported languages with metadata.
 */
export function getLanguageOptions(): Array<{
  code: LanguageCode;
  name: string;
  direction: "ltr" | "rtl";
}> {
  return SUPPORTED_LANGUAGES.map((code) => ({
    code,
    name: LANGUAGE_NAMES[code],
    direction: LANGUAGE_DIRECTIONS[code],
  }));
}

/**
 * Format a translation key with parameters.
 * Simple placeholder replacement: {key} -> value
 */
export function formatTranslation(
  key: string,
  params: Record<string, string | number>,
  lang: LanguageCode = "en"
): string {
  let result = t(key, lang);
  for (const [k, v] of Object.entries(params)) {
    result = result.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
  }
  return result;
}

/**
 * Translation provider for React components.
 * Use with useTranslations hook.
 */
export function createTranslationProvider(lang: LanguageCode) {
  return {
    t: (key: string) => t(key, lang),
    glossary: (term: string) => glossary(term, lang),
    format: (key: string, params: Record<string, string | number>) =>
      formatTranslation(key, params, lang),
    lang,
    direction: getDirection(lang),
  };
}

/**
 * Type-safe translation keys.
 * Use this to ensure keys exist at compile time.
 */
export type TranslationKey = keyof typeof TRANSLATIONS;

/**
 * Assert a key exists in translations (for type safety).
 */
export function assertTranslationKey(key: string): asserts key is TranslationKey {
  if (!(key in TRANSLATIONS)) {
    throw new Error(`Translation key not found: ${key}`);
  }
}

/**
 * Get all keys for a namespace (prefix).
 */
export function getNamespaceKeys(namespace: string): TranslationKey[] {
  const prefix = namespace.endsWith(".") ? namespace : `${namespace}.`;
  return Object.keys(TRANSLATIONS)
    .filter((k) => k.startsWith(prefix))
    .filter((k): k is TranslationKey => true);
}

/**
 * Check if a key has translation in a language.
 */
export function hasTranslation(key: string, lang: LanguageCode): boolean {
  const entry = TRANSLATIONS[key];
  return !!entry && lang in entry;
}

/**
 * Get missing translations for a language (for QA).
 */
export function getMissingTranslations(lang: LanguageCode): string[] {
  const missing: string[] = [];
  for (const key of Object.keys(TRANSLATIONS)) {
    if (!hasTranslation(key, lang)) {
      missing.push(key);
    }
  }
  return missing;
}

/**
 * Interpolate a message with ICU-style pluralization (simple version).
 * For complex needs, use a proper i18n library like intl-messageformat.
 */
export function pluralize(
  count: number,
  singularKey: string,
  pluralKey: string,
  lang: LanguageCode = "en"
): string {
  const key = count === 1 ? singularKey : pluralKey;
  return formatTranslation(key, { count }, lang);
}

/**
 * Format a date in the user's locale.
 */
export function formatDate(date: Date, lang: LanguageCode = "en"): string {
  try {
    return date.toLocaleDateString(lang === "zh" ? "zh-CN" : lang, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }
}

/**
 * Format a relative time (e.g., "2 hours ago").
 */
export function formatRelativeTime(date: Date, lang: LanguageCode = "en"): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return t("time.justNow", lang);
  if (diffMins < 60) return pluralize(diffMins, "time.minuteAgo", "time.minutesAgo", lang);
  if (diffHours < 24) return pluralize(diffHours, "time.hourAgo", "time.hoursAgo", lang);
  if (diffDays < 7) return pluralize(diffDays, "time.dayAgo", "time.daysAgo", lang);

  return formatDate(date, lang);
}

// Add missing time translations to the main translations
declare module "./translations" {
  interface TranslationMap {
    "time.justNow": Record<LanguageCode, string>;
    "time.minuteAgo": Record<LanguageCode, string>;
    "time.minutesAgo": Record<LanguageCode, string>;
    "time.hourAgo": Record<LanguageCode, string>;
    "time.hoursAgo": Record<LanguageCode, string>;
    "time.dayAgo": Record<LanguageCode, string>;
    "time.daysAgo": Record<LanguageCode, string>;
  }
}