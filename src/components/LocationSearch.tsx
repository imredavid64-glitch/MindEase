"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { t } from "@/lib/mental-health/i18n/utils";
import { LanguageCode } from "@/lib/mental-health/i18n/translations";

interface LocationSearchProps {
  lang: LanguageCode;
  initialLocation?: string;
  initialRadius?: number;
}

export function LocationSearch({ lang, initialLocation = "", initialRadius = 50 }: LocationSearchProps) {
  const router = useRouter();
  const [location, setLocation] = useState(initialLocation);
  const [radius, setRadius] = useState(initialRadius);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGeocodeAndSearch = async (placeQuery: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/geocode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: placeQuery }),
      });
      const data = await res.json();
      if (res.ok && data.results?.[0]) {
        const { lat, lon } = data.results[0];
        // Save to sessionStorage for returning later
        try {
          sessionStorage.setItem("mindease_lat", String(lat));
          sessionStorage.setItem("mindease_lon", String(lon));
          sessionStorage.setItem("mindease_place", placeQuery);
        } catch {}
        router.push(`/search?lat=${lat}&lon=${lon}&radiusKm=${radius}&lang=${lang}`);
      } else {
        setErrorMsg(t("search.placeNotFound", lang));
      }
    } catch {
      setErrorMsg(t("search.placeError", lang));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) return;
    handleGeocodeAndSearch(location.trim());
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg(t("search.locationDenied", lang));
      return;
    }
    setIsLoading(true);
    setErrorMsg(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        try {
          sessionStorage.setItem("mindease_lat", String(lat));
          sessionStorage.setItem("mindease_lon", String(lon));
          sessionStorage.setItem("mindease_place", "Current Location");
        } catch {}
        router.push(`/search?lat=${lat}&lon=${lon}&radiusKm=${radius}&lang=${lang}`);
      },
      () => {
        setIsLoading(false);
        setErrorMsg(t("search.locationDenied", lang));
      },
      { timeout: 10_000, maximumAge: 60_000 }
    );
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3" role="search">
        <div className="flex-1 relative">
          <label htmlFor="location-input" className="sr-only">
            {t("search.location", lang)}
          </label>
          <input
            type="text"
            id="location-input"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t("search.placePlaceholder", lang)}
            className="w-full px-4 py-4 text-lg border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:border-violet-500 dark:focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:bg-slate-800 dark:text-white"
            autoComplete="off"
            required
          />
        </div>

        <div className="flex items-center gap-2 sm:w-44">
          <label htmlFor="radius-select" className="sr-only">
            {t("search.radius", lang)}
          </label>
          <select
            id="radius-select"
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="flex-1 px-4 py-4 text-lg border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:border-violet-500 dark:focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:bg-slate-800 dark:text-white"
          >
            <option value={10}>10 km</option>
            <option value={25}>25 km</option>
            <option value={50}>50 km</option>
            <option value={100}>100 km</option>
            <option value={200}>200 km</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={isLoading || !location.trim()}
          className="px-8 py-4 text-lg font-semibold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
        >
          {isLoading ? t("common.loading", lang) : t("search.go", lang)}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-x-6 gap-y-2 text-sm">
        <button
          type="button"
          onClick={handleUseMyLocation}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 text-violet-600 dark:text-violet-400 hover:underline font-medium"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {t("search.useMyLocation", lang)}
        </button>

        <p className="max-w-md text-xs leading-relaxed text-gray-500 dark:text-gray-400">
          {t("search.privacy", lang)}
        </p>
      </div>

      {errorMsg && (
        <div className="mt-3 p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-xl text-red-600 dark:text-red-400 text-sm">
          {errorMsg}
        </div>
      )}
    </div>
  );
}
