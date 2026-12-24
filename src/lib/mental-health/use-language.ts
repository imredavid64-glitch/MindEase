"use client";

import { useEffect, useSyncExternalStore } from "react";
import { detectLanguage, getDirection } from "./i18n/utils";
import { isSupportedLanguage, type LanguageCode } from "./i18n/translations";

/**
 * The interface language: the saved choice, else the browser's, else English.
 * A module-level store, so every component on the page switches together.
 */

const STORAGE_KEY = "mindease_lang";

const listeners = new Set<() => void>();
let current: LanguageCode | null = null;

function read(): LanguageCode {
  if (current) return current;
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Blocked storage: fall back to detection.
  }
  current = stored && isSupportedLanguage(stored) ? stored : detectLanguage();
  return current;
}

export function setLanguage(lang: LanguageCode): void {
  current = lang;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // The choice still holds for this session.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Server and first client render use English; the real choice follows right after hydration. */
export function useLanguage() {
  const lang = useSyncExternalStore(subscribe, read, () => "en" as LanguageCode);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = getDirection(lang);
  }, [lang]);

  return { lang, setLang: setLanguage, dir: getDirection(lang) };
}
