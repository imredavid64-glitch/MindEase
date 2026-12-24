"use client";

import { useState } from "react";
import { CrisisBanner } from "@/components/CrisisBanner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/lib/mental-health/use-language";
import { t } from "@/lib/mental-health/i18n/utils";
import { getAllCrisisResources } from "@/lib/mental-health/crisis";
import { CRISIS_LINES_CHECKED } from "@/lib/mental-health/crisis";
import Link from "next/link";

export default function CrisisPage() {
  const { lang, setLang, dir } = useLanguage();
  const resources = getAllCrisisResources();

  return (
    <div className="min-h-screen flex flex-col bg-red-50/30 dark:bg-slate-950" dir={dir}>
      <CrisisBanner lang={lang} />

      <SiteHeader lang={lang}>
        <LanguageSwitcher currentLang={lang} onChange={setLang} />
      </SiteHeader>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-black text-gray-900 dark:text-white mb-4 tracking-tight">
            {t("crisis.page.title", lang)}
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
            {t("crisis.page.intro", lang)}
          </p>
        </div>

        <div className="grid gap-6">
          {resources.map((resource) => (
            <div key={resource.id} className="bg-white dark:bg-slate-900 border-2 border-red-100 dark:border-red-900/30 rounded-3xl p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{resource.name}</h2>
                  <p className="text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">{resource.description}</p>

                  <div className="flex flex-wrap gap-2">
                    {resource.specialPopulations.map((pop) => (
                      <span key={pop} className="px-2.5 py-1 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-400 rounded-lg text-xs font-bold uppercase tracking-wider">
                        {pop}
                      </span>
                    ))}
                    <span className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 rounded-lg text-xs font-bold uppercase tracking-wider">
                      24/7
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-3 shrink-0">
                  {resource.phone && (
                    <a
                      href={`tel:${resource.phone}`}
                      className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-red-600 hover:bg-red-700 text-white text-lg font-black rounded-2xl transition-all shadow-lg shadow-red-500/20"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      {resource.phone === "988" ? t("crisis.page.call", lang) : resource.phone}
                    </a>
                  )}

                  {resource.id.includes("text") && (
                    <div className="text-center">
                      <p className="text-sm font-bold text-gray-900 dark:text-white mb-1">{t("crisis.page.text", lang)}</p>
                      <p className="text-xs text-gray-500">{t("checkin.savedHere", lang)}</p>
                    </div>
                  )}

                  {resource.website && (
                    <a
                      href={resource.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-900 dark:text-gray-200 font-bold rounded-2xl transition-colors"
                    >
                      {t("crisis.page.chat", lang)}
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl p-8">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">{t("crisis.page.elsewhere", lang)}</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-6 leading-relaxed">
              {t("crisis.banner.usOnly", lang).split(".")[1]}.
            </p>
            <a
              href="https://findahelpline.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-violet-600 dark:text-violet-400 font-bold hover:underline"
            >
              {t("crisis.page.elsewhereLink", lang)}
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">{t("crisis.page.local", lang)}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-6 leading-relaxed">
                Find clinics, hospitals and local support groups near you.
              </p>
            </div>
            <Link
              href={`/search?lang=${lang}`}
              className="inline-flex items-center gap-2 text-violet-600 dark:text-violet-400 font-bold hover:underline"
            >
              {t("nav.search", lang)}
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
        </div>

        <div className="mt-12 text-center text-xs text-gray-500 dark:text-gray-500 flex flex-col gap-2">
          <p>{t("crisis.page.checked", lang).replace("{date}", CRISIS_LINES_CHECKED)}</p>
          <Link href={`/?lang=${lang}`} className="hover:text-gray-800 dark:hover:text-gray-200 font-bold">
            ← {t("crisis.page.safe", lang)}
          </Link>
        </div>
      </main>

      <SiteFooter lang={lang} />
    </div>
  );
}
