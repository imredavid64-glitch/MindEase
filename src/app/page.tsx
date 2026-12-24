"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CrisisBanner } from "@/components/CrisisBanner";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { t, detectLanguage, type LanguageCode } from "@/lib/mental-health/i18n/utils";

export default function HomePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [lang, setLang] = useState<LanguageCode>("en");
  const [location, setLocation] = useState("");
  const [radius, setRadius] = useState(50);
  const [isLoading, setIsLoading] = useState(false);

  // Detect language on mount
  useEffect(() => {
    const detected = detectLanguage();
    setLang(detected);
    // Also check URL param
    const urlLang = searchParams.get("lang") as LanguageCode;
    if (urlLang) setLang(urlLang);
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) return;
    setIsLoading(true);

    // Geocode the location first
    fetch(`/api/geocode?q=${encodeURIComponent(location)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.results?.[0]) {
          const { lat, lon } = data.results[0];
          router.push(`/search?lat=${lat}&lon=${lon}&radiusKm=${radius}&lang=${lang}`);
        } else {
          alert(t("search.error", lang));
        }
      })
      .catch(() => alert(t("search.error", lang)))
      .finally(() => setIsLoading(false));
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Crisis banner - always visible */}
      <CrisisBanner lang={lang} />

      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2" aria-label={t("app.name", lang)}>
              <svg className="w-8 h-8 text-violet-600 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span className="text-xl font-bold text-gray-900 dark:text-white">{t("app.name", lang)}</span>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <Link href="/search" className="text-gray-600 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                {t("nav.search", lang)}
              </Link>
              <Link href="/crisis" className="text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 transition-colors font-medium">
                {t("nav.crisis", lang)}
              </Link>
              <Link href="/checkin" className="text-gray-600 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400 transition-colors">
                {t("nav.checkin", lang)}
              </Link>
            </nav>

            <div className="flex items-center gap-4">
              <LanguageSwitcher currentLang={lang} onChange={setLang} />
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col">
        {/* Hero section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-violet-50 to-white dark:from-slate-900 dark:to-slate-950 py-20 lg:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
                {t("app.tagline", lang)}
              </h1>
              <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto">
                {t("app.description", lang)}
              </p>

              {/* Search form */}
              <form onSubmit={handleSearch} className="w-full max-w-2xl mx-auto" role="search">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <label htmlFor="location" className="sr-only">
                      {t("search.location", lang)}
                    </label>
                    <input
                      type="text"
                      id="location"
                      name="location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder={t("search.location", lang)}
                      className="w-full px-4 py-4 text-lg border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:border-violet-500 dark:focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:bg-slate-800 dark:text-white"
                      autoComplete="off"
                      required
                    />
                  </div>
                  <div className="flex items-center gap-2 sm:w-48">
                    <label htmlFor="radius" className="sr-only">
                      {t("search.radius", lang)}
                    </label>
                    <select
                      id="radius"
                      name="radius"
                      value={radius}
                      onChange={(e) => setRadius(Number(e.target.value))}
                      className="flex-1 px-4 py-4 text-lg border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:border-violet-500 dark:focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:bg-slate-800 dark:text-white"
                    >
                      <option value={10}>{t("filter.maxDistance", lang).replace("(km)", "(10 km)")}</option>
                      <option value={25}>25 km</option>
                      <option value={50}>50 km</option>
                      <option value={100}>100 km</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading || !location.trim()}
                    className="w-full sm:w-auto px-8 py-4 text-lg font-semibold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                  >
                    {isLoading ? t("search.loading", lang) : t("search.title", lang)}
                  </button>
                </div>
              </form>

              {/* Trust indicators */}
              <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>SAMHSA verified</span>
                </span>
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>988 Lifeline</span>
                </span>
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Crisis Text Line</span>
                </span>
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{t("footer.sources", lang).split(":")[1].split(",")[0].trim()}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Background decoration */}
          <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
            <div className="absolute top-20 left-10 w-72 h-72 bg-violet-200/30 dark:bg-violet-900/20 rounded-full blur-3xl" />
            <div className="absolute bottom-20 right-10 w-96 h-96 bg-emerald-200/30 dark:bg-emerald-900/20 rounded-full blur-3xl" />
          </div>
        </section>

        {/* Features section */}
        <section className="py-20 bg-white dark:bg-slate-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                {t("nav.search", lang)} &amp; More
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                Everything you need to find the right mental health support
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Feature 1: Search */}
              <Link
                href="/search"
                className="group p-6 bg-gray-50 dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 hover:border-violet-300 dark:hover:border-violet-700 transition-all duration-200"
              >
                <div className="w-12 h-12 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center mb-4 group-hover:bg-violet-200 dark:group-hover:bg-violet-900/50 transition-colors">
                  <svg className="w-6 h-6 text-violet-600 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {t("nav.search", lang)}
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Find counselors, clinics, peer groups, and crisis lines near you with smart filters for language, insurance, and more.
                </p>
              </Link>

              {/* Feature 2: Crisis */}
              <Link
                href="/crisis"
                className="group p-6 bg-gray-50 dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200"
              >
                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center mb-4 group-hover:bg-red-200 dark:group-hover:bg-red-900/50 transition-colors">
                  <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {t("nav.crisis", lang)}
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Immediate access to 988 Suicide &amp; Crisis Lifeline and Crisis Text Line. Available 24/7 in multiple languages.
                </p>
              </Link>

              {/* Feature 3: Mood Check-in */}
              <Link
                href="/checkin"
                className="group p-6 bg-gray-50 dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 hover:border-green-300 dark:hover:border-green-700 transition-all duration-200"
              >
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-200 dark:group-hover:bg-green-900/50 transition-colors">
                  <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {t("nav.checkin", lang)}
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Track your mood privately on your device. See trends over time and get gentle nudges to reach out when needed.
                </p>
              </Link>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-20 bg-gray-50 dark:bg-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                How It Works
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center p-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-violet-100 dark:bg-violet-900/30 rounded-2xl flex items-center justify-center text-2xl font-bold text-violet-600 dark:text-violet-400">
                  1
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Enter Location</h3>
                <p className="text-gray-600 dark:text-gray-300">Type your city, zip code, or allow browser location to find resources near you.</p>
              </div>
              <div className="text-center p-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-violet-100 dark:bg-violet-900/30 rounded-2xl flex items-center justify-center text-2xl font-bold text-violet-600 dark:text-violet-400">
                  2
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Filter &amp; Sort</h3>
                <p className="text-gray-600 dark:text-gray-300">Filter by type, language, insurance, cost, and virtual options. Sort by distance or relevance.</p>
              </div>
              <div className="text-center p-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-violet-100 dark:bg-violet-900/30 rounded-2xl flex items-center justify-center text-2xl font-bold text-violet-600 dark:text-violet-400">
                  3
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Connect &amp; Save</h3>
                <p className="text-gray-600 dark:text-gray-300">Get directions, call directly, or save resources for later. All data stays on your device.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Language support highlight */}
        <section className="py-20 bg-white dark:bg-slate-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Available in 7 Languages
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto">
              Full interface translation with glossary-locked medical terms. Right-to-left support for Arabic.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {["en", "es", "zh", "vi", "ar", "hi", "bn"].map((code) => (
                <span
                  key={code}
                  className="px-4 py-2 bg-gray-100 dark:bg-slate-800 rounded-full text-sm font-medium text-gray-700 dark:text-gray-200"
                >
                  {code.toUpperCase()}
                </span>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 dark:bg-slate-900 border-t border-gray-200 dark:border-slate-700 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <Link href="/" className="flex items-center gap-2 mb-4">
                <svg className="w-8 h-8 text-violet-600 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span className="text-xl font-bold text-gray-900 dark:text-white">{t("app.name", lang)}</span>
              </Link>
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
                {t("app.description", lang)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {t("footer.disclaimer", lang)}
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                <li><Link href="/search" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">{t("nav.search", lang)}</Link></li>
                <li><Link href="/crisis" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">{t("nav.crisis", lang)}</Link></li>
                <li><Link href="/checkin" className="hover:text-green-600 dark:hover:text-green-400 transition-colors">{t("nav.checkin", lang)}</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Data Sources</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                <li>SAMHSA Treatment Locator</li>
                <li>988 Suicide &amp; Crisis Lifeline</li>
                <li>Crisis Text Line</li>
                <li>Psychology Today</li>
                <li>OpenStreetMap</li>
                <li>HRSA Health Centers</li>
                <li>NAMI Affiliates</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-slate-700 text-center text-xs text-gray-500 dark:text-gray-400">
            <p>{t("footer.sources", lang)}</p>
            <p className="mt-1">{t("footer.license", lang)}</p>
            <p className="mt-2">Built for Cosmo Hacks 2026 • Tech for Student &amp; Community Life</p>
          </div>
        </div>
      </footer>
    </div>
  );
}