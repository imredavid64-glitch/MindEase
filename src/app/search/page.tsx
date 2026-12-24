"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CrisisBanner } from "@/components/CrisisBanner";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ResourceCard } from "@/components/ResourceCard";
import { FilterSidebar } from "@/components/FilterSidebar";
import { t, detectLanguage, type LanguageCode } from "@/lib/mental-health/i18n/utils";
import type { Resource, FilterState } from "@/lib/mental-health/types";
import { DEFAULT_FILTER_STATE } from "@/lib/mental-health/types";

function SearchPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [lang, setLang] = useState<LanguageCode>("en");
  const [resources, setResources] = useState<Resource[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTER_STATE);
  const [showFilters, setShowFilters] = useState(false);
  const [isCrisisMode, setIsCrisisMode] = useState(false);
  const [crisisRisk, setCrisisRisk] = useState("low");

  const lat = Number(searchParams.get("lat")) || 40.7128;
  const lon = Number(searchParams.get("lon")) || -74.006;
  const radiusKm = Number(searchParams.get("radiusKm")) || 50;
  const offset = Number(searchParams.get("offset")) || 0;
  const limit = Number(searchParams.get("limit")) || 20;

  useEffect(() => {
    const detected = detectLanguage();
    setLang(detected);
    const urlLang = searchParams.get("lang") as LanguageCode;
    if (urlLang) setLang(urlLang);
  }, [searchParams]);

  const fetchResources = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        lat: String(lat),
        lon: String(lon),
        radiusKm: String(radiusKm),
        offset: String(offset),
        limit: String(limit),
        filters: JSON.stringify(filters),
      });

      const res = await fetch(`/api/search?${params}`);
      const data = await res.json();

      setResources(data.resources || []);
      setTotal(data.total || 0);
      setHasMore(data.hasMore || false);
      setIsCrisisMode(data.isCrisisMode || false);
      setCrisisRisk(data.crisisRisk || "low");
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setIsLoading(false);
    }
  }, [lat, lon, radiusKm, offset, limit, filters]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    router.push(
      `/search?lat=${lat}&lon=${lon}&radiusKm=${radiusKm}&lang=${lang}&filters=${encodeURIComponent(JSON.stringify(newFilters))}`
    );
  };

  const handleLoadMore = () => {
    const newOffset = offset + limit;
    router.push(
      `/search?lat=${lat}&lon=${lon}&radiusKm=${radiusKm}&lang=${lang}&offset=${newOffset}&filters=${encodeURIComponent(JSON.stringify(filters))}`
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <CrisisBanner lang={lang} />

      <header className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="text-xl font-bold text-gray-900 dark:text-white">
              {t("app.name", lang)}
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/search" className="text-violet-600 dark:text-violet-400 font-medium">
                {t("nav.search", lang)}
              </Link>
              <Link href="/crisis" className="text-red-600 dark:text-red-400 font-medium">
                {t("nav.crisis", lang)}
              </Link>
              <Link href="/checkin" className="text-green-600 dark:text-green-400 font-medium">
                {t("nav.checkin", lang)}
              </Link>
            </nav>
            <LanguageSwitcher currentLang={lang} onChange={setLang} />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Search header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {t("search.title", lang)}
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            {total} {t("search.results", lang)}
            {isCrisisMode && (
              <span className="ml-2 text-red-600 dark:text-red-400 font-medium">
                (Crisis mode active)
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filter toggle for mobile */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden w-full py-3 bg-gray-100 dark:bg-slate-800 rounded-xl font-medium text-gray-700 dark:text-gray-200"
          >
            {showFilters ? "Hide Filters" : "Show Filters"}
          </button>

          {/* Filter sidebar */}
          <div className={`lg:block ${showFilters ? "block" : "hidden"} lg:w-80 shrink-0`}>
            <FilterSidebar filters={filters} onChange={handleFilterChange} lang={lang} />
          </div>

          {/* Results */}
          <div className="flex-1">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600" />
                <span className="ml-3 text-gray-600 dark:text-gray-300">{t("search.loading", lang)}</span>
              </div>
            ) : resources.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-gray-600 dark:text-gray-300 mb-4">{t("search.noResults", lang)}</p>
                <Link href="/" className="text-violet-600 dark:text-violet-400 hover:underline">
                  Back to home
                </Link>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {resources.map((resource) => (
                    <ResourceCard key={resource.id} resource={resource} lang={lang} />
                  ))}
                </div>

                {hasMore && (
                  <div className="mt-8 text-center">
                    <button
                      onClick={handleLoadMore}
                      className="px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-medium transition-colors"
                    >
                      Load More ({total - resources.length} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <SearchPageContent />
    </Suspense>
  );
}