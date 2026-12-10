"use client";

/**
 * CatalogueTable.tsx
 * Editorial borderless monochrome policy catalogue with clean underline filters.
 */

import React, { useMemo, useState } from "react";
import { CatalogueOption } from "@/lib/mock/mockCatalogue";
import OptionCard from "./OptionCard";

interface CatalogueTableProps {
  options: CatalogueOption[];
  recommendedOptionId?: number;
  probabilitiesMap?: Record<number, number | null>;
  suggestedStartDate?: string | null;
}

const RISK_FILTERS = ["All", "Demo", "Severe", "Moderate", "Mild"] as const;
const DURATION_FILTERS = ["All", "2 hours", "30 days", "60 days", "90 days", "120 days"] as const;

export default function CatalogueTable({
  options,
  recommendedOptionId,
  probabilitiesMap,
  suggestedStartDate,
}: CatalogueTableProps) {
  const [selectedRisk, setSelectedRisk] = useState<string>("All");
  const [selectedDuration, setSelectedDuration] = useState<string>("All");

  const filteredOptions = useMemo(() => {
    return options.filter((opt) => {
      const matchRisk =
        selectedRisk === "All" || opt.riskLabel.toLowerCase() === selectedRisk.toLowerCase();
      const matchDuration =
        selectedDuration === "All" || opt.durationLabel.toLowerCase() === selectedDuration.toLowerCase();
      return matchRisk && matchDuration;
    });
  }, [options, selectedRisk, selectedDuration]);

  return (
    <div className="space-y-10 text-black dark:text-white">
      {/* ── Fixed Terms Policy Notice (borderless editorial strip) ─────── */}
      <div className="border-t border-black/15 dark:border-white/15 pt-6 flex items-start gap-3.5">
        <div className="text-black dark:text-white flex-shrink-0 mt-0.5 opacity-75">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-medium text-black dark:text-white">Deterministic Smart Contract Catalogue</p>
          <p className="mt-1 text-xs text-black/65 dark:text-white/65 leading-relaxed">
            All policy durations, triggers, and guaranteed payouts are pre-committed on-chain in{" "}
            <code className="text-black dark:text-white font-medium">CropInsurance.sol</code>. Select any catalogue option and specify your future start date.
          </p>
        </div>
      </div>

      {/* ── Filters Bar (Open, borderless underline tabs) ──────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-black/15 dark:border-white/15 pt-6">
        {/* Risk Filter */}
        <div className="flex flex-wrap items-center gap-6">
          <span className="text-[11px] uppercase tracking-[0.14em] text-black/50 dark:text-white/50">
            Risk Tier
          </span>
          {RISK_FILTERS.map((risk) => {
            const active = selectedRisk === risk;
            return (
              <button
                key={risk}
                type="button"
                onClick={() => setSelectedRisk(risk)}
                className={`pb-1 text-xs transition-all cursor-pointer border-b ${
                  active
                    ? "border-black dark:border-white text-black dark:text-white font-medium opacity-100"
                    : "border-transparent text-black dark:text-white opacity-55 hover:opacity-100 font-light"
                }`}
              >
                {risk}
              </button>
            );
          })}
        </div>

        {/* Duration Filter */}
        <div className="flex items-center gap-3">
          <label htmlFor="duration-filter" className="text-[11px] uppercase tracking-[0.14em] text-black/50 dark:text-white/50">
            Duration
          </label>
          <select
            id="duration-filter"
            value={selectedDuration}
            onChange={(e) => setSelectedDuration(e.target.value)}
            className="border-b border-black/30 dark:border-white/30 bg-transparent px-1 py-1 text-xs text-black dark:text-white outline-none focus:border-black dark:focus:border-white cursor-pointer"
          >
            {DURATION_FILTERS.map((d) => (
              <option key={d} value={d} className="bg-white dark:bg-black text-black dark:text-white">
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Policy Options Grid ───────────────────────────────────────── */}
      {filteredOptions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
          {filteredOptions.map((opt) => (
            <OptionCard
              key={opt.optionId}
              option={opt}
              recommended={opt.optionId === recommendedOptionId}
              deficitProbability={probabilitiesMap ? probabilitiesMap[opt.optionId] : undefined}
              suggestedStartDate={suggestedStartDate}
            />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center text-black/65 dark:text-white/65 border-t border-black/15 dark:border-white/15">
          <p className="text-base font-light text-black dark:text-white">No Policy Options Match Your Filter</p>
          <p className="mt-1 text-xs">Try resetting the risk or duration filters above.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedRisk("All");
              setSelectedDuration("All");
            }}
            className="mt-5 inline-block border-b border-black dark:border-white pb-0.5 text-xs font-medium text-black dark:text-white hover:opacity-75 transition-opacity cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
