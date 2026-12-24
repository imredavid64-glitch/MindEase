"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CrisisBanner } from "@/components/CrisisBanner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ResourceCard } from "@/components/ResourceCard";
import { FilterSidebar } from "@/components/FilterSidebar";
import { useLanguage } from "@/lib/mental-health/use-language";
import { t } from "@/lib/mental-health/i18n/utils";
import type { Resource, FilterState } from "@/lib/mental-health/types";
import { DEFAULT_FILTER_STATE } from "@/lib/mental-health/types";

function SearchPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { lang, setLang, dir } = useLanguage();

  const [resources, setResources] = useState<Resource[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [degraded, setDegraded] = useState(false);
  const [crisisLines, setCrisisLines] = useState<Resource[]>([]);
  const [isCrisisMode, setIsCrisisMode] = useState(false);

  const [filters, setFilters] = useState<FilterState>(() => {
    const fParam = searchParams.get("filters");
    if (fParam) {
      try {
        return { ...DEFAULT_FILTER_STATE, ...JSON.parse(fParam) };
      } catch {}
    }
    return DEFAULT_FILTER_STATE;
  });

  const [showFilters, setShowFilters] = useState(false);

  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));
  const radiusKm = Number(searchParams.get("radiusKm")) || 50;
  const offset = Number(searchParams.get("offset")) || 0;
  const limit = Number(searchParams.get("limit")) || 20;

  const fetchResources = useCallback(async (isLoadMore = false) => {
    if (isNaN(lat) || isNaN(lon)) return;

    setIsLoading(true);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat,
          lon,
          radiusKm,
          offset: isLoadMore ? offset : 0,
          limit,
          filters,
        }),
      });
      const data = await res.json();

      if (isLoadMore) {
        setResources((prev) => [...prev, ...(data.resources || [])]);
      } else {
        setResources(data.resources || []);
      }

      setTotal(data.total || 0);
      setHasMore(data.hasMore || false);
      setIsCrisisMode(data.isCrisisMode || false);
      setDegraded(data.degraded || false);
      setCrisisLines(data.crisisLines || []);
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
    const params = new URLSearchParams(searchParams.toString());
    params.set("filters", JSON.stringify(newFilters));
    params.set("offset", "0"); // Reset pagination on filter change
    router.push(`/search?${params.toString()}`);
  };

  const handleLoadMore = () => {
    const newOffset = offset + limit;
    const params = new URLSearchParams(searchParams.toString());
    params.set("offset", String(newOffset));
    router.push(`/search?${params.toString()}`);
    fetchResources(true);
  };

  const hasLocation = !isNaN(lat) && !isNaN(lon);

  return (
    <div className="min-h-screen flex flex-col" dir={dir}>
      <CrisisBanner lang={lang} />

      <SiteHeader lang={lang}>
        <LanguageSwitcher currentLang={lang} onChange={setLang} />
      </SiteHeader>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {!hasLocation ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm">
            <div className="w-20 h-20 bg-violet-100 dark:bg-violet-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-violet-600 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{t("search.setLocation", lang)}</h1>
            <button
              onClick={() => router.push(`/?lang=${lang}`)}
              className="px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold transition-colors"
            >
              {t("search.change", lang)}
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight mb-2">
                  {t("search.title", lang)}
                </h1>
                <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                  <span className="bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded-lg font-bold text-gray-700 dark:text-gray-300">
                    {total} {t("search.results", lang)}
                  </span>
                  <span>•</span>
                  <button
                    onClick={() => router.push(`/?lang=${lang}`)}
                    className="text-violet-600 dark:text-violet-400 hover:underline font-medium"
                  >
                    {t("search.change", lang)}
                  </button>
                </div>
              </div>

              {isCrisisMode && (
                <div className="flex items-center gap-2 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 px-4 py-2 rounded-xl border border-red-100 dark:border-red-900/30 text-sm font-bold">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  {t("search.crisisMode", lang)}
                </div>
              )}
            </div>

            <div className="flex flex-col lg:flex-row gap-8 items-start">
              {/* Mobile filter toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden w-full flex items-center justify-center gap-2 py-4 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl font-bold text-gray-700 dark:text-gray-200 shadow-sm"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                {showFilters ? t("search.hideFilters", lang) : t("search.showFilters", lang)}
              </button>

              <aside className={`lg:block ${showFilters ? "block" : "hidden"} w-full lg:w-80 shrink-0 sticky top-24`}>
                <FilterSidebar filters={filters} onChange={handleFilterChange} lang={lang} />
              </aside>

              <div className="flex-1 w-full space-y-6">
                {degraded && (
                  <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/30 rounded-2xl flex gap-3 text-amber-800 dark:text-amber-200 text-sm leading-relaxed">
                    <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    {t("search.degraded", lang)}
                  </div>
                )}

                {isLoading && !resources.length ? (
                  <div className="flex flex-col items-center justify-center py-32 bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm">
                    <div className="w-12 h-12 border-4 border-violet-100 dark:border-violet-900/30 border-t-violet-600 dark:border-t-violet-400 rounded-full animate-spin mb-4" />
                    <p className="text-gray-500 dark:text-gray-400 font-medium">{t("search.loading", lang)}</p>
                  </div>
                ) : resources.length === 0 ? (
                  <div className="text-center py-32 bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm">
                    <p className="text-gray-600 dark:text-gray-300 mb-6 font-medium px-6">{t("search.noResults", lang)}</p>
                    <button
                      onClick={() => handleFilterChange(DEFAULT_FILTER_STATE)}
                      className="text-violet-600 dark:text-violet-400 font-bold hover:underline"
                    >
                      {t("filter.clear", lang)}
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-6">
                      {resources.map((resource) => (
                        <ResourceCard key={resource.id} resource={resource} lang={lang} />
                      ))}
                    </div>

                    {hasMore && (
                      <div className="mt-12 text-center pb-20">
                        <button
                          onClick={handleLoadMore}
                          disabled={isLoading}
                          className="px-10 py-4 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl font-black shadow-lg shadow-violet-500/20 transition-all disabled:opacity-50"
                        >
                          {isLoading ? t("common.loading", lang) : t("search.loadMore", lang).replace("{count}", String(total - resources.length))}
                        </button>
                      </div>
                    )}

                    <div className="pt-10 border-t border-gray-100 dark:border-slate-800 space-y-6">
                      <div className="p-6 bg-gray-50 dark:bg-slate-900 rounded-2xl text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                        <p className="mb-3 font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest text-[10px]">
                          {t("home.limits.title", lang)}
                        </p>
                        <p>{t("search.coverage", lang)}</p>
                        <p className="mt-3 font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest text-[10px]">
                          {t("resource.source", lang)}
                        </p>
                        <p>{t("search.attribution", lang)}</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      <SiteFooter lang={lang} />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950">
        <div className="w-12 h-12 border-4 border-violet-100 dark:border-violet-900/30 border-t-violet-600 dark:border-t-violet-400 rounded-full animate-spin" />
      </div>
    }>
      <SearchPageContent />
    </Suspense>
  );
}
