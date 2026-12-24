"use client";

import Link from "next/link";
import { t } from "@/lib/mental-health/i18n/utils";
import { LanguageCode } from "@/lib/mental-health/i18n/translations";

interface SiteHeaderProps {
  lang: LanguageCode;
  children?: React.ReactNode;
}

export function SiteHeader({ lang, children }: SiteHeaderProps) {
  return (
    <header className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href={`/?lang=${lang}`} className="flex items-center gap-2" aria-label={t("app.name", lang)}>
            <svg className="w-8 h-8 text-violet-600 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span className="text-xl font-bold text-gray-900 dark:text-white">{t("app.name", lang)}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href={`/search?lang=${lang}`} className="text-gray-600 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-400 transition-colors font-medium">
              {t("nav.search", lang)}
            </Link>
            <Link href={`/crisis?lang=${lang}`} className="text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 transition-colors font-medium">
              {t("nav.crisis", lang)}
            </Link>
            <Link href={`/checkin?lang=${lang}`} className="text-gray-600 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors font-medium">
              {t("nav.checkin", lang)}
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            {children}
          </div>
        </div>
      </div>
    </header>
  );
}
