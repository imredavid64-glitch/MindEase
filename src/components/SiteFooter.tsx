"use client";

import Link from "next/link";
import { t } from "@/lib/mental-health/i18n/utils";
import { LanguageCode } from "@/lib/mental-health/i18n/translations";

interface SiteFooterProps {
  lang: LanguageCode;
}

export function SiteFooter({ lang }: SiteFooterProps) {
  return (
    <footer className="bg-gray-50 dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link href={`/?lang=${lang}`} className="flex items-center gap-2 mb-4">
              <svg className="w-8 h-8 text-violet-600 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span className="text-xl font-bold text-gray-900 dark:text-white">{t("app.name", lang)}</span>
            </Link>
            <p className="text-gray-600 dark:text-gray-300 text-sm mb-6 max-w-sm">
              {t("app.description", lang)}
            </p>
            <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-xl">
              <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                <strong>{t("footer.disclaimer", lang).split(".")[0]}.</strong> {t("footer.disclaimer", lang).split(".").slice(1).join(".")}
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 uppercase text-xs tracking-widest">
              {t("footer.explore", lang)}
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href={`/search?lang=${lang}`} className="text-gray-600 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                  {t("nav.search", lang)}
                </Link>
              </li>
              <li>
                <Link href={`/crisis?lang=${lang}`} className="text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors">
                  {t("nav.crisis", lang)}
                </Link>
              </li>
              <li>
                <Link href={`/checkin?lang=${lang}`} className="text-gray-600 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                  {t("nav.checkin", lang)}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 uppercase text-xs tracking-widest">
              {t("footer.sourcesTitle", lang)}
            </h4>
            <ul className="space-y-3 text-sm text-gray-500 dark:text-gray-500">
              <li className="leading-tight">{t("footer.sourceCrisis", lang)}</li>
              <li className="leading-tight">{t("footer.sourceOsm", lang)}</li>
              <li className="leading-tight">{t("footer.sourcePlaces", lang)}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500 dark:text-gray-500">
          <div className="flex items-center gap-4">
            <p>{t("footer.license", lang)}</p>
            <a href="https://github.com/imredavid64-glitch/mindease" target="_blank" rel="noopener noreferrer" className="hover:text-gray-800 dark:hover:text-gray-200 underline">
              GitHub
            </a>
          </div>
          <p className="text-center">
            Built for <strong>Cosmo Hacks 2026</strong> • Tech for Student & Community Life
          </p>
        </div>
      </div>
    </footer>
  );
}
