"use client";

import type { ChangeEvent } from "react";
import { INSURANCE_TYPES, type FilterState, type ResourceType } from "@/lib/mental-health/types";
import { getLanguageOptions, t, type LanguageCode } from "@/lib/mental-health/i18n/utils";

interface FilterSidebarProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  lang: LanguageCode;
}

const RESOURCE_TYPES: ResourceType[] = [
  "counselor",
  "clinic",
  "peer-group",
  "hospital",
  "school-counselor",
  "telehealth",
];

function toggle<T>(values: readonly T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

function Checklist<T extends string>({
  values,
  options,
  label,
  onToggle,
}: {
  values: readonly T[];
  options: readonly { value: T; label: string }[];
  label: string;
  onToggle: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-gray-900 dark:text-white">{label}</legend>
      <div className="space-y-2">
        {options.map((option) => (
          <label key={option.value} className="flex cursor-pointer items-start gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input
              type="checkbox"
              checked={values.includes(option.value)}
              onChange={() => onToggle(option.value)}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Filter controls never imply that missing map data means "no"; the API keeps unknowns visible. */
export function FilterSidebar({ filters, onChange, lang }: FilterSidebarProps) {
  const update = (patch: Partial<FilterState>) => onChange({ ...filters, ...patch });
  const updateQuery = (event: ChangeEvent<HTMLInputElement>) => update({ query: event.target.value.slice(0, 2000) });
  const clear = () =>
    onChange({
      types: [...filters.types],
      languages: [],
      insurance: [],
      virtualOnly: false,
      acceptingNewOnly: false,
      maxDistanceKm: filters.maxDistanceKm,
      costRange: null,
      specialPopulations: [],
      query: "",
    });

  return (
    <aside className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t("search.filters", lang)}</h2>
        <button type="button" onClick={clear} className="text-sm font-medium text-violet-700 underline dark:text-violet-300">
          {t("filter.clear", lang)}
        </button>
      </div>

      <div className="space-y-6">
        <label className="block text-sm font-semibold text-gray-900 dark:text-white">
          {t("filter.query", lang)}
          <input
            type="search"
            value={filters.query}
            onChange={updateQuery}
            maxLength={2000}
            placeholder={t("filter.queryPlaceholder", lang)}
            className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 font-normal text-gray-900 placeholder:text-gray-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
          />
        </label>
        <p className="-mt-4 text-xs leading-relaxed text-gray-600 dark:text-gray-300">{t("filter.queryHint", lang)}</p>

        <Checklist
          label={t("filter.types", lang)}
          values={filters.types.filter((type) => type !== "crisis-line")}
          options={RESOURCE_TYPES.map((value) => ({ value, label: t(`resource.type.${value}`, lang) }))}
          onToggle={(value) => {
            // Crisis support is always injected and cannot be hidden by filters.
            const next = toggle(filters.types.filter((type) => type !== "crisis-line"), value);
            update({ types: ["crisis-line", ...next] });
          }}
        />

        <Checklist
          label={t("filter.languages", lang)}
          values={filters.languages}
          options={getLanguageOptions().map(({ code, name }) => ({ value: code, label: name }))}
          onToggle={(value) => update({ languages: toggle(filters.languages, value) })}
        />

        <Checklist
          label={t("filter.insurance", lang)}
          values={filters.insurance}
          options={INSURANCE_TYPES.map((value) => ({ value, label: t(`insurance.${value}`, lang) }))}
          onToggle={(value) => update({ insurance: toggle(filters.insurance, value) })}
        />

        <label className="flex cursor-pointer items-start gap-2 text-sm text-gray-700 dark:text-gray-200">
          <input
            type="checkbox"
            checked={filters.virtualOnly}
            onChange={(event) => update({ virtualOnly: event.target.checked })}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
          />
          {t("filter.virtualOnly", lang)}
        </label>
        <label className="flex cursor-pointer items-start gap-2 text-sm text-gray-700 dark:text-gray-200">
          <input
            type="checkbox"
            checked={filters.acceptingNewOnly}
            onChange={(event) => update({ acceptingNewOnly: event.target.checked })}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
          />
          {t("filter.acceptingNewOnly", lang)}
        </label>
        <label className="block text-sm font-semibold text-gray-900 dark:text-white">
          {t("filter.maxDistance", lang)}
          <input
            type="number"
            min="1"
            max="200"
            step="1"
            value={filters.maxDistanceKm}
            onChange={(event) => {
              const value = Number(event.target.value);
              if (Number.isFinite(value)) update({ maxDistanceKm: Math.min(200, Math.max(1, value)) });
            }}
            className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 font-normal text-gray-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
          />
        </label>
        <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300">{t("filter.unknownNote", lang)}</p>
      </div>
    </aside>
  );
}
