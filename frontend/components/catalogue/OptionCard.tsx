"use client";

/**
 * OptionCard.tsx
 * Editorial borderless monochrome policy option item:
 * - No enclosing boxes, no rounded pills, no colored text.
 * - Pure black text in light mode, pure white text in dark mode.
 */

import React from "react";
import Link from "next/link";
import { CatalogueOption } from "@/lib/mock/mockCatalogue";
import { formatProbability, formatRainfall, formatRtt } from "@/lib/utils/formatters";
import { fromDateOnlyInputToUtc } from "@/lib/utils/dateHelpers";
import { ROUTES } from "@/lib/utils/constants";
import { IconSpark, IconPolicy } from "@/components/shared/Icons";

interface OptionCardProps {
  option: CatalogueOption;
  recommended?: boolean;
  deficitProbability?: number | null;
  suggestedStartDate?: string | null;
}

export default function OptionCard({
  option,
  recommended = false,
  deficitProbability,
  suggestedStartDate,
}: OptionCardProps) {
  const suggestedStartUnix = suggestedStartDate ? fromDateOnlyInputToUtc(suggestedStartDate) : undefined;
  const enrollHref = `${ROUTES.ENROLL}?option=${option.optionId}${
    recommended && suggestedStartUnix ? `&suggestedStart=${suggestedStartUnix}` : ""
  }`;

  return (
    <div
      className={`flex flex-col justify-between border-t pt-6 pb-4 transition-colors text-black dark:text-white ${
        recommended
          ? "border-black dark:border-white"
          : "border-black/15 dark:border-white/15"
      }`}
    >
      <div>
        {/* Header: Option ID & Risk Tier (plain text, no pill boxes) */}
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.12em]">
          <span className="inline-flex items-center gap-1.5 text-black/60 dark:text-white/60">
            <IconPolicy className="h-3.5 w-3.5" />
            <span>Option #{option.optionId}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 text-black/75 dark:text-white/75">
            {recommended && !option.isDemo && <IconSpark className="h-3 w-3" />}
            <span>
              {recommended && !option.isDemo
                ? `AI Recommended · ${option.riskLabel}`
                : option.isDemo
                ? "Demo · 2 Hours"
                : `${option.riskLabel} Cover`}
            </span>
          </span>
        </div>

        {/* Duration */}
        <div className="mt-4">
          <p className="text-3xl font-extralight tracking-[-0.03em] text-black dark:text-white">
            {option.durationLabel}
          </p>
          <p className="text-xs text-black/55 dark:text-white/55 mt-1">
            {option.isDemo ? "Contract simulation window" : "Seasonal agricultural window"}
          </p>
        </div>

        {/* Deficit Risk Probability (open hairline row, no box) */}
        {!option.isDemo && deficitProbability !== undefined && deficitProbability !== null && (
          <div className="mt-4 flex items-center justify-between border-t border-black/10 dark:border-white/10 pt-3 text-xs">
            <span className="text-black/60 dark:text-white/60">Shortfall Probability</span>
            <span className="font-medium tabular-nums text-black dark:text-white">
              {formatProbability(deficitProbability)}
            </span>
          </div>
        )}

        {/* Parametric Trigger and Payout Details (open grid, no inner grey box) */}
        <div className="mt-5 grid grid-cols-2 gap-6 border-t border-black/10 dark:border-white/10 pt-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-black/55 dark:text-white/55">
              Rainfall Trigger
            </p>
            <p className="mt-1 text-lg font-light tabular-nums text-black dark:text-white">
              {formatRainfall(option.triggerMm)}
            </p>
            <p className="text-[11px] text-black/50 dark:text-white/50">Strictly below (&lt;)</p>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-black/55 dark:text-white/55">
              Guaranteed Payout
            </p>
            <p className="mt-1 text-lg font-light tabular-nums text-black dark:text-white">
              {formatRtt(option.payoutRtt.toString(), 0)}
            </p>
            <p className="text-[11px] text-black/50 dark:text-white/50">Simulated RTT Tokens</p>
          </div>
        </div>
      </div>

      {/* Action CTA (classic borderless link or clean solid CTA for recommended) */}
      <div className="mt-6 pt-3">
        <Link
          href={enrollHref}
          className={
            recommended
              ? "inline-block bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 text-xs font-medium tracking-wide hover:opacity-85 transition-opacity focus:outline-none"
              : "inline-flex items-center gap-1.5 text-xs font-medium tracking-wide text-black dark:text-white border-b border-black/40 dark:border-white/40 pb-1 hover:border-black dark:hover:border-white transition-colors focus:outline-none"
          }
        >
          {recommended ? `Enroll Recommended #${option.optionId} →` : `Select Option #${option.optionId} →`}
        </Link>
      </div>
    </div>
  );
}
