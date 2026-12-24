"use client";

import { useState, useMemo } from "react";
import { CrisisBanner } from "@/components/CrisisBanner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/lib/mental-health/use-language";
import { t, formatDate } from "@/lib/mental-health/i18n/utils";
import { useMoodEntries, addMoodEntry, deleteMoodEntry, clearAllData } from "@/lib/mental-health/store";
import { computeTrend, averageRating, localDate, MIN_RATING, MAX_RATING } from "@/lib/mental-health/checkin";
import Link from "next/link";

export default function CheckinPage() {
  const { lang, setLang, dir } = useLanguage();
  const entries = useMoodEntries();

  const [rating, setRating] = useState(5);
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const stats = useMemo(() => {
    const avg = averageRating(entries);
    const trend = computeTrend(entries);
    return { avg, trend };
  }, [entries]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    addMoodEntry({
      date: localDate(),
      rating,
      notes: notes.trim() || undefined,
    });
    setNotes("");
    setIsSaving(false);
  };

  const handleClearAll = () => {
    clearAllData();
    setShowConfirmClear(false);
  };

  return (
    <div className="min-h-screen flex flex-col" dir={dir}>
      <CrisisBanner lang={lang} />

      <SiteHeader lang={lang}>
        <LanguageSwitcher currentLang={lang} onChange={setLang} />
      </SiteHeader>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">
            {t("checkin.title", lang)}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {t("checkin.subtitle", lang)}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Form */}
          <div className="md:col-span-2 space-y-8">
            <section className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="rating" className="block text-lg font-bold text-gray-900 dark:text-white mb-4">
                    {t("checkin.rating", lang)}
                  </label>
                  <input
                    type="range"
                    id="rating"
                    min={MIN_RATING}
                    max={MAX_RATING}
                    step="1"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full h-3 bg-gray-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <div className="flex justify-between mt-4">
                    <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400">{rating}</span>
                    <span className="text-xs text-gray-400 font-medium uppercase tracking-wider self-end">
                      {t("checkin.scale", lang)}
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="notes" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    {t("checkin.notes", lang)}
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                >
                  {isSaving ? t("common.loading", lang) : t("checkin.save", lang)}
                </button>
              </form>
            </section>

            {/* History */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white px-2">
                {t("checkin.history", lang)}
              </h2>

              {entries.length === 0 ? (
                <div className="p-12 text-center bg-gray-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-gray-200 dark:border-slate-800">
                  <p className="text-gray-500 dark:text-gray-400">{t("checkin.noData", lang)}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {entries.map((entry) => (
                    <div key={entry.id} className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex items-start justify-between gap-4">
                      <div className="flex gap-4">
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center text-xl font-black text-emerald-600 dark:text-emerald-400 shrink-0">
                          {entry.rating}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white">{formatDate(new Date(entry.date), lang)}</p>
                          {entry.notes && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">{entry.notes}</p>}
                        </div>
                      </div>
                      <button
                        onClick={() => deleteMoodEntry(entry.id)}
                        className="text-gray-400 hover:text-red-600 p-1 transition-colors"
                        title={t("checkin.delete", lang)}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Stats & Sidebar */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
              <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-6">
                {t("checkin.average", lang)}
              </h3>
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-5xl font-black text-gray-900 dark:text-white">
                  {stats.avg !== null ? stats.avg.toFixed(1) : "—"}
                </span>
                <span className="text-gray-400 text-sm font-bold">/ 10</span>
              </div>

              <div className="pt-6 border-t border-gray-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{t("checkin.trend", lang)}</span>
                  {stats.trend !== "unknown" && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      stats.trend === "improving" ? "bg-emerald-100 text-emerald-700" :
                      stats.trend === "declining" ? "bg-red-100 text-red-700" :
                      "bg-gray-100 text-gray-700"
                    }`}>
                      {t(`checkin.${stats.trend}`, lang)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  {stats.trend === "unknown" ? t("checkin.trendUnknown", lang) : t("checkin.trendNote", lang)}
                </p>
              </div>
            </div>

            <div className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 rounded-3xl p-6">
              <h3 className="font-bold text-red-900 dark:text-red-400 mb-3 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {t("checkin.crisisPrompt", lang)}
              </h3>
              <p className="text-sm text-red-800/80 dark:text-red-300/60 mb-4 leading-relaxed">
                {t("checkin.disclaimer", lang)}
              </p>
              <Link
                href={`/crisis?lang=${lang}`}
                className="inline-flex items-center gap-2 text-red-700 dark:text-red-400 font-bold hover:underline"
              >
                {t("nav.crisis", lang)}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </div>

            <div className="pt-6">
              {!showConfirmClear ? (
                <button
                  onClick={() => setShowConfirmClear(true)}
                  className="w-full py-3 text-xs font-bold text-gray-400 hover:text-red-600 transition-colors"
                >
                  {t("checkin.clearAll", lang)}
                </button>
              ) : (
                <div className="p-4 bg-gray-50 dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-4 font-medium">{t("checkin.confirmClear", lang)}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={handleClearAll}
                      className="flex-1 py-2 bg-red-600 text-white text-[10px] font-black rounded-lg uppercase tracking-wider"
                    >
                      {t("checkin.delete", lang)}
                    </button>
                    <button
                      onClick={() => setShowConfirmClear(false)}
                      className="flex-1 py-2 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-200 text-[10px] font-black rounded-lg uppercase tracking-wider"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <SiteFooter lang={lang} />
    </div>
  );
}
