"use client";

import { useSyncExternalStore } from "react";
import type { MoodEntry, MoodEntryId, Resource } from "./types";

/**
 * Browser-only persistence. Everything here stays in this browser's localStorage:
 * there is no account and no backend copy.
 *
 * Search history is deliberately not stored: on a shared or monitored phone it would
 * show what someone looked for.
 */

const STORAGE_PREFIX = "mindease_";
const MAX_MOOD_ENTRIES = 365;
const MAX_SAVED_RESOURCES = 50;

type Listener = () => void;

function createStore<T>(key: string, initial: T, isValid: (v: unknown) => v is T) {
  const storageKey = `${STORAGE_PREFIX}${key}`;
  const listeners = new Set<Listener>();
  let value = initial;

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isValid(parsed)) value = parsed;
      }
    } catch {
      // Unreadable or blocked storage: start empty rather than fail.
    }
  }

  return {
    get: () => value,
    set(next: T) {
      value = next;
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Quota or blocked storage: the value still holds for this session.
      }
      listeners.forEach((l) => l());
    },
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getServerSnapshot: () => initial,
  };
}

const EMPTY: never[] = [];
const isArray = <T,>(v: unknown): v is T[] => Array.isArray(v);

// ---- Saved resources ---------------------------------------------------------------------

const savedStore = createStore<Resource[]>("saved", EMPTY, isArray);

export function useSavedResources(): Resource[] {
  return useSyncExternalStore(savedStore.subscribe, savedStore.get, savedStore.getServerSnapshot);
}

export function saveResource(resource: Resource): void {
  const current = savedStore.get();
  if (current.some((r) => r.id === resource.id)) return;
  savedStore.set([resource, ...current].slice(0, MAX_SAVED_RESOURCES));
}

export function unsaveResource(id: string): void {
  savedStore.set(savedStore.get().filter((r) => r.id !== id));
}

// ---- Mood entries ------------------------------------------------------------------------

const moodStore = createStore<MoodEntry[]>("mood", EMPTY, isArray);

export function useMoodEntries(): MoodEntry[] {
  return useSyncExternalStore(moodStore.subscribe, moodStore.get, moodStore.getServerSnapshot);
}

export function addMoodEntry(input: { date: string; rating: number; notes?: string }): MoodEntry {
  const now = new Date().toISOString();
  const entry: MoodEntry = {
    id: `mood-${Date.now()}-${Math.random().toString(36).slice(2, 9)}` as MoodEntryId,
    date: input.date,
    rating: input.rating,
    notes: input.notes?.trim() || undefined,
    tags: [],
    createdAt: now,
    updatedAt: now,
  };
  moodStore.set([entry, ...moodStore.get()].slice(0, MAX_MOOD_ENTRIES));
  return entry;
}

export function deleteMoodEntry(id: MoodEntryId): void {
  moodStore.set(moodStore.get().filter((e) => e.id !== id));
}

// ---- Wipe --------------------------------------------------------------------------------

/** Removes everything MindEase has stored in this browser. */
export function clearAllData(): void {
  if (typeof window === "undefined") return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(STORAGE_PREFIX)) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Blocked storage: nothing to remove.
  }
  savedStore.set(EMPTY);
  moodStore.set(EMPTY);
}
