"use client";

import { useState } from "react";
import { CrisisBanner } from "@/components/CrisisBanner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { LocationSearch } from "@/components/LocationSearch";
import { useLanguage } from "@/lib/mental-health/use-language";
import { t } from "@/lib/mental-health/i18n/utils";

export default function HomePage() {
  const { lang, setLang, dir } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col" dir={dir}>
      <CrisisBanner lang={lang} />

      <SiteHeader lang={lang}>
        <LanguageSwitcher currentLang={lang} onChange={setLang} />
      </SiteHeader>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-violet-50 to-white dark:from-slate-900 dark:to-slate-950 py-20 lg:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-gray-900 dark:text-white mb-6 tracking-tight leading-tight">
                {t("app.tagline", lang)}
              </h1>
              <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
                {t("app.description", lang)}
              </p>

              <LocationSearch lang={lang} />

              {/* Trust Indicators */}
              <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm font-medium text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  988 Lifeline
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Crisis Text Line
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  OpenStreetMap
                </span>
              </div>
            </div>
          </div>

          {/* Background decoration */}
          <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-200/20 dark:bg-violet-900/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-200/20 dark:bg-emerald-900/10 rounded-full blur-3xl" />
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-24 bg-white dark:bg-slate-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-3 gap-10">
              <div className="group p-8 bg-gray-50 dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 transition-all hover:shadow-xl hover:-translate-y-1">
                <div className="w-14 h-14 bg-violet-100 dark:bg-violet-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <svg className="w-7 h-7 text-violet-600 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{t("nav.search", lang)}</h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">
                  {t("home.feature.search", lang)}
                </p>
              </div>

              <div className="group p-8 bg-gray-50 dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 transition-all hover:shadow-xl hover:-translate-y-1">
                <div className="w-14 h-14 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <svg className="w-7 h-7 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{t("nav.crisis", lang)}</h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">
                  {t("home.feature.crisis", lang)}
                </p>
              </div>

              <div className="group p-8 bg-gray-50 dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 transition-all hover:shadow-xl hover:-translate-y-1">
                <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <svg className="w-7 h-7 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{t("nav.checkin", lang)}</h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">
                  {t("home.feature.checkin", lang)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-24 bg-gray-50 dark:bg-slate-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-16 text-center tracking-tight">
              {t("home.how.title", lang)}
            </h2>
            <div className="grid md:grid-cols-3 gap-12">
              <div className="relative">
                <div className="text-6xl font-black text-violet-600/10 dark:text-violet-400/10 absolute -top-10 -left-4 select-none">1</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{t("home.how.1.title", lang)}</h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{t("home.how.1.body", lang)}</p>
              </div>
              <div className="relative">
                <div className="text-6xl font-black text-violet-600/10 dark:text-violet-400/10 absolute -top-10 -left-4 select-none">2</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{t("home.how.2.title", lang)}</h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{t("home.how.2.body", lang)}</p>
              </div>
              <div className="relative">
                <div className="text-6xl font-black text-violet-600/10 dark:text-violet-400/10 absolute -top-10 -left-4 select-none">3</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{t("home.how.3.title", lang)}</h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{t("home.how.3.body", lang)}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Coverage Note */}
        <section className="py-24 bg-white dark:bg-slate-950">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="p-8 bg-violet-50 dark:bg-violet-950/20 rounded-3xl border border-violet-100 dark:border-violet-900/30">
              <h2 className="text-xl font-bold text-violet-900 dark:text-violet-100 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {t("home.limits.title", lang)}
              </h2>
              <p className="text-violet-800/80 dark:text-violet-200/70 leading-relaxed">
                {t("home.limits.body", lang)}
              </p>
            </div>
          </div>
        </section>

        {/* Translation Disclaimer */}
        <section className="py-24 bg-gray-50 dark:bg-slate-900/50 border-t border-gray-100 dark:border-slate-800">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{t("home.languages.title", lang)}</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
              {t("home.languages.body", lang)}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {["en", "es", "zh", "vi", "ar", "hi", "bn"].map((code) => (
                <span key={code} className="px-4 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-200 shadow-sm uppercase tracking-wider">
                  {code}
                </span>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </div>
  );
}
