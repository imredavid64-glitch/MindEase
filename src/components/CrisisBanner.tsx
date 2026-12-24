import Link from "next/link";
import { t, type LanguageCode } from "@/lib/mental-health/i18n/utils";

interface CrisisBannerProps {
  lang: LanguageCode;
}

/** Always visible: the US crisis routes are not conditional on location, filtering, or search. */
export function CrisisBanner({ lang }: CrisisBannerProps) {
  return (
    <aside className="border-b border-red-200 bg-red-50 text-red-950 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-100" aria-label={t("nav.crisis", lang)}>
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3 text-sm sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <strong>{t("crisis.banner.title", lang)}</strong>
          <a className="font-semibold underline underline-offset-2" href="tel:988">
            {t("crisis.banner.call", lang)}
          </a>
          <a className="font-semibold underline underline-offset-2" href="sms:741741?body=HOME">
            {t("crisis.banner.text", lang)}
          </a>
          <a
            className="font-semibold underline underline-offset-2"
            href="https://988lifeline.org/chat/"
            target="_blank"
            rel="noreferrer"
          >
            {t("crisis.banner.chat", lang)}
          </a>
          <Link className="font-semibold underline underline-offset-2" href="/crisis">
            {t("nav.crisis", lang)}
          </Link>
        </div>
        <p className="max-w-5xl text-xs leading-relaxed text-red-800 dark:text-red-200">{t("crisis.banner.usOnly", lang)}</p>
      </div>
    </aside>
  );
}
