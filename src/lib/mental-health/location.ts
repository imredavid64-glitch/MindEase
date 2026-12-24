"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_SEARCH_PARAMS } from "./types";

/**
 * The place a person is searching around, passed from the landing page to the results
 * page through sessionStorage. Not the URL (URLs end up in history, logs and referrers) and
 * not localStorage (it should not outlive the tab). It never leaves the browser except as
 * the coordinates sent to /api/search.
 */

export interface SearchLocation {
  lat: number;
  lon: number;
  /** What to show the person: the place they typed or the geocoder's name for it. */
  label: string;
  radiusKm: number;
}

export const RADIUS_OPTIONS_KM = [10, 25, 50, 100] as const;

const STORAGE_KEY = "mindease_location";

/** Validates something read back from storage; anything off means "no location". */
export function parseStoredLocation(raw: unknown): SearchLocation | null {
  if (!raw || typeof raw !== "object") return null;
  const { lat, lon, label, radiusKm } = raw as Record<string, unknown>;
  if (typeof lat !== "number" || !Number.isFinite(lat) || lat < -90 || lat > 90) return null;
  if (typeof lon !== "number" || !Number.isFinite(lon) || lon < -180 || lon > 180) return null;
  if (typeof label !== "string") return null;
  const radius =
    typeof radiusKm === "number" && Number.isFinite(radiusKm) && radiusKm >= 1 && radiusKm <= 200
      ? radiusKm
      : DEFAULT_SEARCH_PARAMS.radiusKm;
  return { lat, lon, label: label.slice(0, 200), radiusKm: radius };
}

// ---- Store (undefined = not read yet, null = no location chosen) ------------------------

type Snapshot = SearchLocation | null | undefined;

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedValue: Snapshot;

function read(): Snapshot {
  let raw: string | null = null;
  try {
    raw = sessionStorage.getItem(STORAGE_KEY);
  } catch {
    // Blocked storage: behave as if nothing was chosen.
  }
  // Same string, same object, so useSyncExternalStore sees a stable snapshot.
  if (raw === cachedRaw && cachedValue !== undefined) return cachedValue;
  cachedRaw = raw;
  try {
    cachedValue = raw ? parseStoredLocation(JSON.parse(raw)) : null;
  } catch {
    cachedValue = null;
  }
  return cachedValue;
}

function emit() {
  listeners.forEach((l) => l());
}

export function writeLocation(location: SearchLocation): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(location));
  } catch {
    // Blocked storage: the search page will ask again.
  }
  emit();
}

export function clearLocation(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to remove.
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSearchLocation(): Snapshot {
  return useSyncExternalStore(subscribe, read, () => undefined);
}
