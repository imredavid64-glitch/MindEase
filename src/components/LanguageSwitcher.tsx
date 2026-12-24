"use client";

import { getLanguageOptions, t, type LanguageCode } from "@/lib/mental-health/i18n/utils";

interface LanguageSwitcherProps {
  currentLang: LanguageCode;
  onChange: (lang: LanguageCode) => void;
}

/** A native select keeps the language picker accessible and compact on a phone. */
export function LanguageSwitcher({ currentLang, onChange }: LanguageSwitcherProps) {
  return (
    <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
      <span className="sr-only">{t("nav.language", currentLang)}</span>
      <span aria-hidden="true">🌐</span>
      <select
        value={currentLang}
        onChange={(event) => onChange(event.target.value as LanguageCode)}
        className="max-w-32 rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-800"
        aria-label={t("nav.language", currentLang)}
      >
        {getLanguageOptions().map(({ code, name }) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
