"use client";

import { useState } from "react";
import { Resource, RESOURCE_TYPE_META } from "@/lib/mental-health/types";
import { LanguageCode } from "@/lib/mental-health/i18n/translations";
import { t } from "@/lib/mental-health/i18n/utils";
import { useSavedResources, saveResource, unsaveResource } from "@/lib/mental-health/store";

interface ResourceCardProps {
  resource: Resource & { distanceKm?: number };
  lang: LanguageCode;
}

export function ResourceCard({ resource, lang }: ResourceCardProps) {
  const saved = useSavedResources();
  const isSaved = saved.some((r) => r.id === resource.id);

  const typeMeta = RESOURCE_TYPE_META[resource.type] || {
    label: resource.type,
    icon: "📍",
    description: "",
    color: "#6B7280",
  };

  const handleSaveToggle = () => {
    if (isSaved) {
      unsaveResource(resource.id);
    } else {
      saveResource(resource);
    }
  };

  return (
    <article className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-3">
          <span
            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
            style={{ backgroundColor: `${typeMeta.color}15`, color: typeMeta.color }}
            aria-hidden="true"
          >
            {typeMeta.icon}
          </span>
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-1" style={{ backgroundColor: `${typeMeta.color}15`, color: typeMeta.color }}>
              {t(`resource.type.${resource.type}`, lang)}
            </span>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              {resource.name}
            </h3>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveToggle}
          aria-label={isSaved ? t("resource.unsave", lang) : t("resource.save", lang)}
          className={`p-2.5 rounded-xl border transition-colors ${
            isSaved
              ? "bg-violet-50 dark:bg-violet-950/50 border-violet-200 dark:border-violet-800 text-violet-600 dark:text-violet-400"
              : "border-gray-200 dark:border-slate-700 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          }`}
        >
          <svg className="w-5 h-5" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
        </button>
      </div>

      {resource.description && (
        <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 leading-relaxed">
          {resource.description}
        </p>
      )}

      {/* Address & Distance */}
      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4 pb-4 border-b border-gray-100 dark:border-slate-800">
        {resource.nationwide ? (
          <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {t("resource.nationwide", lang)}
          </span>
        ) : resource.address ? (
          <span className="inline-flex items-center gap-1.5">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {resource.address}, {resource.city} {resource.state}
            {typeof resource.distanceKm === "number" && (
              <span className="text-gray-400">({resource.distanceKm.toFixed(1)} {t("resource.distance", lang)})</span>
            )}
          </span>
        ) : null}

        {resource.hours && (
          <span className="inline-flex items-center gap-1.5">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {resource.hours}
          </span>
        )}
      </div>

      {/* Badges / attributes */}
      <div className="flex flex-wrap gap-2 mb-6">
        {resource.acceptingNew === true && (
          <span className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 rounded-lg text-xs font-medium">
            {t("resource.acceptingNew", lang)}
          </span>
        )}
        {resource.acceptingNew === false && (
          <span className="px-2.5 py-1 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 rounded-lg text-xs font-medium">
            {t("resource.notAccepting", lang)}
          </span>
        )}

        {resource.virtual === true && (
          <span className="px-2.5 py-1 bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 rounded-lg text-xs font-medium">
            {t("resource.virtual", lang)}
          </span>
        )}

        {resource.languages.length > 0 ? (
          <span className="px-2.5 py-1 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 rounded-lg text-xs font-medium">
            {t("resource.languages", lang)}: {resource.languages.join(", ").toUpperCase()}
          </span>
        ) : (
          <span className="px-2.5 py-1 bg-gray-50 dark:bg-slate-800/50 text-gray-400 dark:text-gray-500 rounded-lg text-xs font-medium">
            {t("resource.languages", lang)}: {t("resource.notStated", lang)}
          </span>
        )}

        {resource.acceptsInsurance.length > 0 ? (
          resource.acceptsInsurance.map((ins) => (
            <span key={ins} className="px-2.5 py-1 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 rounded-lg text-xs font-medium">
              {t(`insurance.${ins}`, lang) || ins}
            </span>
          ))
        ) : (
          <span className="px-2.5 py-1 bg-gray-50 dark:bg-slate-800/50 text-gray-400 dark:text-gray-500 rounded-lg text-xs font-medium">
            {t("resource.insurance", lang)}: {t("resource.notStated", lang)}
          </span>
        )}
      </div>

      {/* Actions and provenance */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-gray-100 dark:border-slate-800 text-xs text-gray-500 dark:text-gray-400">
        <div>
          <p>
            {t("resource.source", lang)}: <strong className="text-gray-700 dark:text-gray-200">{resource.source}</strong>
            {resource.sourceUrl && (
              <>
                {" "}•{" "}
                <a href={resource.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-violet-600 dark:text-violet-400 hover:underline">
                  {t("resource.sourcePage", lang)} ↗
                </a>
              </>
            )}
          </p>
          <p className="mt-0.5 text-gray-400">
            {t("resource.lastVerified", lang)}: {resource.lastVerified || t("resource.dateNotStated", lang)}
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {resource.phone && (
            <a
              href={`tel:${resource.phone}`}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-medium rounded-xl text-sm transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              {t("resource.call", lang)}: {resource.phone}
            </a>
          )}

          {resource.website && (
            <a
              href={resource.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-4 py-2.5 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-200 font-medium rounded-xl text-sm transition-colors"
            >
              {t("resource.website", lang)} ↗
            </a>
          )}

          {!resource.nationwide && resource.latitude !== 0 && (
            <a
              href={`https://www.openstreetmap.org/?mlat=${resource.latitude}&mlon=${resource.longitude}#map=16/${resource.latitude}/${resource.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-4 py-2.5 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-200 font-medium rounded-xl text-sm transition-colors"
            >
              {t("resource.viewOnMap", lang)} ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
