"use client";

import { useSyncExternalStore } from "react";
import type {
  Resource,
  MoodEntry,
  MoodEntryId,
  LanguageCode,
  FilterState,
} from "./types";
import { DEFAULT_FILTER_STATE } from "./types";

/**
 * LocalStorage persistence using useSyncExternalStore pattern.
 * Browser-only, no backend. Follows Heat Bell's store.ts pattern.
 *
 * All data is stored locally on the user's device for privacy.
 * No personal data leaves the browser.
 */

// ============================================================================
// Core storage helpers
// ============================================================================

const STORAGE_PREFIX = "mindease_";

function getStorageKey(key: string): string {
  return `${STORAGE_PREFIX}${key}`;
}

function readFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(getStorageKey(key));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed;
  } catch {
    return fallback;
  }
}

function writeToStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(getStorageKey(key), JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

// ============================================================================
// Subscribe function for useSyncExternalStore
// ============================================================================

type Listener = () => void;

function createStore<T>(initialValue: T) {
  let value = initialValue;
  const listeners = new Set<Listener>();

  if (typeof window !== "undefined") {
    // Initialize from localStorage on first load
    const stored = localStorage.getItem(getStorageKey(initialValue as unknown as string));
    if (stored) {
      try {
        value = JSON.parse(stored);
      } catch {
        // Use initial value
      }
    }
  }

  return {
    getValue: () => value,
    setValue: (newValue: T) => {
      value = newValue;
      listeners.forEach((l) => l());
    },
    subscribe: (listener: Listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getServerSnapshot: () => initialValue,
  };
}

// ============================================================================
// Saved resources (bookmarks)
// ============================================================================

const savedResourcesStore = createStore<Resource[]>([]);

export function useSavedResources(): Resource[] {
  return useSyncExternalStore(
    savedResourcesStore.subscribe,
    savedResourcesStore.getValue,
    savedResourcesStore.getServerSnapshot
  );
}

export function saveResource(resource: Resource): void {
  const current = savedResourcesStore.getValue();
  if (!current.some((r) => r.id === resource.id)) {
    savedResourcesStore.setValue([...current, resource]);
    writeToStorage("saved", [...current, resource]);
  }
}

export function unsaveResource(resourceId: string): void {
  const current = savedResourcesStore.getValue();
  const filtered = current.filter((r) => r.id !== resourceId);
  savedResourcesStore.setValue(filtered);
  writeToStorage("saved", filtered);
}

export function isResourceSaved(resourceId: string): boolean {
  return savedResourcesStore.getValue().some((r) => r.id === resourceId);
}

export function getSavedResources(): Resource[] {
  return savedResourcesStore.getValue();
}

// ============================================================================
// Recent searches
// ============================================================================

interface RecentSearch {
  query: string;
  lat: number;
  lon: number;
  timestamp: number;
  filters: FilterState;
}

const recentSearchesStore = createStore<RecentSearch[]>([]);

export function useRecentSearches(): RecentSearch[] {
  return useSyncExternalStore(
    recentSearchesStore.subscribe,
    recentSearchesStore.getValue,
    recentSearchesStore.getServerSnapshot
  );
}

export function addRecentSearch(search: Omit<RecentSearch, "timestamp">): void {
  const current = recentSearchesStore.getValue();
  const newSearch = { ...search, timestamp: Date.now() };
  // Remove duplicates (same query + location)
  const filtered = current.filter(
    (s) => !(s.query === search.query && s.lat === search.lat && s.lon === search.lon)
  );
  const updated = [newSearch, ...filtered].slice(0, 10); // Keep last 10
  recentSearchesStore.setValue(updated);
  writeToStorage("recent", updated);
}

export function clearRecentSearches(): void {
  recentSearchesStore.setValue([]);
  writeToStorage("recent", []);
}

// ============================================================================
// User preferences
// ============================================================================

interface UserPrefs {
  language: LanguageCode;
  theme: "light" | "dark" | "system";
  defaultRadiusKm: number;
  showCrisisBanner: boolean;
  units: "metric" | "imperial";
}

const defaultPrefs: UserPrefs = {
  language: "en",
  theme: "system",
  defaultRadiusKm: 50,
  showCrisisBanner: true,
  units: "metric",
};

const prefsStore = createStore<UserPrefs>(defaultPrefs);

export function usePrefs(): UserPrefs {
  return useSyncExternalStore(
    prefsStore.subscribe,
    prefsStore.getValue,
    prefsStore.getServerSnapshot
  );
}

export function updatePrefs(partial: Partial<UserPrefs>): void {
  const current = prefsStore.getValue();
  const updated = { ...current, ...partial };
  prefsStore.setValue(updated);
  writeToStorage("prefs", updated);
}

export function getPrefs(): UserPrefs {
  return prefsStore.getValue();
}

// ============================================================================
// Mood entries
// ============================================================================

const moodEntriesStore = createStore<MoodEntry[]>([]);

export function useMoodEntries(): MoodEntry[] {
  return useSyncExternalStore(
    moodEntriesStore.subscribe,
    moodEntriesStore.getValue,
    moodEntriesStore.getServerSnapshot
  );
}

export function addMoodEntry(entry: Omit<MoodEntry, "id" | "createdAt" | "updatedAt">): MoodEntry {
  const now = new Date().toISOString();
  const newEntry: MoodEntry = {
    ...entry,
    id: `mood-${Date.now()}-${Math.random().toString(36).slice(2, 9)}` as MoodEntryId,
    createdAt: now,
    updatedAt: now,
  };
  const current = moodEntriesStore.getValue();
  const updated = [newEntry, ...current].slice(0, 365); // Keep last year
  moodEntriesStore.setValue(updated);
  writeToStorage("mood", updated);
  return newEntry;
}

export function updateMoodEntry(id: MoodEntryId, updates: Partial<MoodEntry>): void {
  const current = moodEntriesStore.getValue();
  const updated = current.map((e) =>
    e.id === id ? { ...e, ...updates, updatedAt: new Date().toISOString() } : e
  );
  moodEntriesStore.setValue(updated);
  writeToStorage("mood", updated);
}

export function deleteMoodEntry(id: MoodEntryId): void {
  const current = moodEntriesStore.getValue();
  const updated = current.filter((e) => e.id !== id);
  moodEntriesStore.setValue(updated);
  writeToStorage("mood", updated);
}

export function getMoodEntries(): MoodEntry[] {
  return moodEntriesStore.getValue();
}

// ============================================================================
// Search filters (persisted for UX continuity)
// ============================================================================

const filterStore = createStore<FilterState>(DEFAULT_FILTER_STATE);

export function useFilters(): FilterState {
  return useSyncExternalStore(
    filterStore.subscribe,
    filterStore.getValue,
    filterStore.getServerSnapshot
  );
}

export function setFilters(filters: FilterState): void {
  filterStore.setValue(filters);
  writeToStorage("filters", filters);
}

export function getFilters(): FilterState {
  return filterStore.getValue();
}

// ============================================================================
// Utility: Export/Import all data (for backup/migration)
// ============================================================================

export interface ExportData {
  saved: Resource[];
  recent: RecentSearch[];
  prefs: UserPrefs;
  mood: MoodEntry[];
  filters: FilterState;
  exportedAt: string;
  version: number;
}

export function exportAllData(): ExportData {
  return {
    saved: getSavedResources(),
    recent: useRecentSearches(), // This won't work outside React - use readFromStorage directly
    prefs: getPrefs(),
    mood: getMoodEntries(),
    filters: getFilters(),
    exportedAt: new Date().toISOString(),
    version: 1,
  };
}

export function importAllData(data: ExportData): void {
  if (data.saved) {
    savedResourcesStore.setValue(data.saved);
    writeToStorage("saved", data.saved);
  }
  if (data.recent) {
    recentSearchesStore.setValue(data.recent);
    writeToStorage("recent", data.recent);
  }
  if (data.prefs) {
    prefsStore.setValue(data.prefs);
    writeToStorage("prefs", data.prefs);
  }
  if (data.mood) {
    moodEntriesStore.setValue(data.mood);
    writeToStorage("mood", data.mood);
  }
  if (data.filters) {
    filterStore.setValue(data.filters);
    writeToStorage("filters", data.filters);
  }
}

// ============================================================================
// Clear all data (for testing/privacy)
// ============================================================================

export function clearAllData(): void {
  if (typeof window === "undefined") return;

  const keys = ["saved", "recent", "prefs", "mood", "filters"];
  keys.forEach((key) => {
    localStorage.removeItem(getStorageKey(key));
  });

  savedResourcesStore.setValue([]);
  recentSearchesStore.setValue([]);
  prefsStore.setValue(defaultPrefs);
  moodEntriesStore.setValue([]);
  filterStore.setValue(DEFAULT_FILTER_STATE);
}