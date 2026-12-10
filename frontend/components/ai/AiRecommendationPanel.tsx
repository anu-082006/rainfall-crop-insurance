"use client";

/**
 * AiRecommendationPanel.tsx
 *
 * Screen 3: AI Policy Recommendation Panel (M3-AP01 to M3-AP07, M3-AP09).
 * Upgraded to borderless shadowy floating layout with Primary Green #0a0a0a.
 *
 * Preserves 100% of underlying state logic, recommendation hooks, and event handlers.
 */

import React, { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  fetchAiRecommendation,
  AiServiceError,
  RecommendResponse,
} from "@/lib/ai/aiClient";
import { CatalogueOption } from "@/lib/mock/mockCatalogue";
import { FarmerProfile } from "@/lib/profile/profileStorage";
import {
  formatProbability,
  formatRainfall,
  formatRtt,
  formatDuration,
} from "@/lib/utils/formatters";
import { fromDateOnlyInputToUtc } from "@/lib/utils/dateHelpers";
import { AI_API_URL, ROUTES } from "@/lib/utils/constants";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { IconAI } from "@/components/shared/Icons";

interface AiRecommendationPanelProps {
  profile: FarmerProfile | null;
  catalogue: CatalogueOption[];
  onRecommendationLoaded?: (response: RecommendResponse | null) => void;
}

export default function AiRecommendationPanel({
  profile,
  catalogue,
  onRecommendationLoaded,
}: AiRecommendationPanelProps) {
  const [recommendation, setRecommendation] = useState<RecommendResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isUnavailable, setIsUnavailable] = useState<boolean>(false);
  const [showComparison, setShowComparison] = useState<boolean>(false);

  // Fetch AI recommendation
  const loadRecommendation = useCallback(async () => {
    if (!profile) {
      setRecommendation(null);
      setError(null);
      setIsUnavailable(false);
      onRecommendationLoaded?.(null);
      return;
    }

    setLoading(true);
    setError(null);
    setIsUnavailable(false);

    try {
      const data = await fetchAiRecommendation(profile, catalogue);
      setRecommendation(data);
      onRecommendationLoaded?.(data);
    } catch (err: unknown) {
      let msg = "Could not fetch AI recommendation.";
      let unavailable = false;

      if (err instanceof AiServiceError) {
        msg = err.message;
        unavailable = err.isUnavailable;
      } else if (err instanceof Error) {
        msg = err.message;
      }

      setError(msg);
      setIsUnavailable(unavailable);
      setRecommendation(null);
      onRecommendationLoaded?.(null);
    } finally {
      setLoading(false);
    }
  }, [profile, catalogue, onRecommendationLoaded]);

  useEffect(() => {
    loadRecommendation();
  }, [loadRecommendation]);

  // Find the recommended catalogue option details
  const recommendedOption = useMemo(() => {
    if (!recommendation) return null;
    return catalogue.find((opt) => opt.optionId === recommendation.recommended_option_id) || null;
  }, [recommendation, catalogue]);

  // Find applicability data for the recommended option
  const recommendedApplicability = useMemo(() => {
    if (!recommendation) return null;
    return recommendation.options.find(
      (opt) => opt.option_id === recommendation.recommended_option_id
    ) || null;
  }, [recommendation]);

  // Convert suggested start date (YYYY-MM-DD) to Unix timestamp
  const suggestedStartUnix = useMemo(() => {
    if (!recommendation?.suggested_start_date) return undefined;
    const ts = fromDateOnlyInputToUtc(recommendation.suggested_start_date);
    return ts > 0 ? ts : undefined;
  }, [recommendation]);

  // Flag if mock model is active
  const isMockModel = useMemo(() => {
    if (!recommendation) return false;
    return (
      recommendation.model_version.toLowerCase().includes("mock") ||
      recommendation.model_name.toLowerCase().includes("mock")
    );
  }, [recommendation]);

  // ── 1. No Profile State (M3-AP05) ──────────────────────────────────────────
  if (!profile) {
    return (
      <div className="border-t border-black/15 dark:border-white/15 pt-8 space-y-5 text-black dark:text-white">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex items-start gap-4">
            <IconAI className="h-6 w-6 mt-0.5 flex-shrink-0 text-black dark:text-white" />
            <div>
              <div className="flex flex-wrap items-baseline gap-3">
                <h3 className="text-xl font-extralight text-black dark:text-white">
                  AI Policy Recommendation
                </h3>
                <span className="text-[11px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                  Advisory Layer
                </span>
              </div>
              <p className="mt-1.5 text-xs text-black/65 dark:text-white/65 max-w-xl leading-relaxed">
                Configure your farmer profile with your farm coordinates, crop type, and sowing date to generate calibrated rainfall deficit risk analysis.
              </p>
            </div>
          </div>

          <Link
            href={ROUTES.PROFILE}
            className="inline-flex flex-shrink-0 items-center justify-center bg-black dark:bg-white px-5 py-2.5 text-xs font-medium text-white dark:text-black hover:opacity-85 transition-opacity"
          >
            Configure Farm Profile &rarr;
          </Link>
        </div>

        {/* Advisory disclaimer footer (M3-AP04) */}
        <div className="border-t border-black/10 dark:border-white/10 pt-3.5 text-[11px] text-black/55 dark:text-white/55">
          <strong className="font-medium text-black dark:text-white">Advisory only:</strong> AI estimates historical risk; the smart contract solely determines on-chain claim eligibility.
        </div>
      </div>
    );
  }

  // ── 2. Loading State (M3-AP05) ──────────────────────────────────────────────
  if (loading) {
    return (
      <div className="border-t border-black/15 dark:border-white/15 py-12 text-center text-black dark:text-white">
        <div className="flex flex-col items-center justify-center">
          <LoadingSpinner size="md" />
          <h3 className="mt-4 text-sm font-medium text-black dark:text-white">
            Querying AI Risk Engine…
          </h3>
          <p className="mt-1 text-xs text-black/60 dark:text-white/60 max-w-md">
            Analyzing 75-year ECMWF ERA5 distributions and aligning growth-stage deficit probabilities for your {profile.crop} crop.
          </p>
        </div>
      </div>
    );
  }

  // ── 3. Error / Service Unavailable State (M3-AP05, M3-AP06) ─────────────────
  if (error || !recommendation) {
    return (
      <div className="border-t border-black/15 dark:border-white/15 pt-8 space-y-5 text-black dark:text-white">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="mt-0.5 text-lg font-light text-black dark:text-white" aria-hidden="true">!</span>
            <div>
              <div className="flex flex-wrap items-baseline gap-3">
                <h3 className="text-lg font-light text-black dark:text-white">
                  AI Recommendation Service Offline
                </h3>
                <span className="text-[11px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                  Optional Service
                </span>
              </div>
              <p className="mt-1.5 text-xs text-black/65 dark:text-white/65 leading-relaxed max-w-2xl">
                {isUnavailable
                  ? `Could not reach the AI recommendation backend at ${AI_API_URL}. The service is optional; you can browse the catalogue below, manually select any policy option, and enroll directly.`
                  : error || "An unexpected error occurred while communicating with the AI service."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadRecommendation}
            className="flex-shrink-0 border-b border-black dark:border-white pb-0.5 text-xs font-medium text-black dark:text-white hover:opacity-70 transition-opacity cursor-pointer"
          >
            Retry Connection
          </button>
        </div>

        <div className="border-t border-black/10 dark:border-white/10 pt-3 text-[11px] text-black/55 dark:text-white/55">
          <strong className="font-medium text-black dark:text-white">Advisory note:</strong> The AI recommendation service is purely advisory. When unavailable, manual catalogue browsing, enrollment, and smart contract claim settlements remain 100% operational (M3-AP06).
        </div>
      </div>
    );
  }

  // ── 4. Active Recommendation State (M3-AP01 to AP04, AP07, AP09) ───────────
  const deficitProbability = recommendedApplicability?.probability_below_trigger ?? 0;
  const deficitPct = formatProbability(deficitProbability);

  return (
    <div className="border-t border-black/15 dark:border-white/15 pt-8 space-y-8 text-black dark:text-white">
      {/* ── Panel Header & Disclaimers (M3-AP01, M3-AP04) ────────────────────── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-5 border-b border-black/10 dark:border-white/10">
        <div className="flex items-start gap-3">
          <IconAI className="h-6 w-6 mt-0.5 flex-shrink-0 text-black dark:text-white" />
          <div>
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="text-2xl font-extralight tracking-[-0.02em] text-black dark:text-white">
                AI Policy Recommendation
              </h2>
              <span className="text-[11px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                {isMockModel ? "Mock AI Model" : "Random Forest v1.0"}
              </span>
            </div>
            <p className="text-xs text-black/60 dark:text-white/60 mt-1">
              Calibrated agro-climatic assessment based on 75-year ECMWF ERA5 precipitation archives.
            </p>
          </div>
        </div>

        <p className="text-[11px] text-black/60 dark:text-white/60 sm:text-right">
          Advisory only &middot; Smart contract decides claim eligibility
        </p>
      </div>

      {/* ── Farmer Context & Model Metadata Strip ───────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-black/65 dark:text-white/65">
        <div>
          Profile:{" "}
          <span className="capitalize font-medium text-black dark:text-white">{profile.crop}</span> · Sown:{" "}
          <span className="font-medium text-black dark:text-white tabular-nums">{profile.sowingDate}</span> · Farm:{" "}
          <span className="font-medium text-black dark:text-white tabular-nums">
            {profile.latitude.toFixed(4)}°, {profile.longitude.toFixed(4)}°
          </span>
        </div>
        <div className="text-[11px] text-black/55 dark:text-white/55">
          Model: <span className="text-black dark:text-white">{recommendation.model_name} ({recommendation.model_version})</span> · Range:{" "}
          <span className="text-black dark:text-white">{recommendation.trained_on_range}</span>
        </div>
      </div>

      {/* ── Main Recommended Option Block (M3-AP02) ─────────────────────────── */}
      {recommendedOption && (
        <div className="border-t border-black dark:border-white pt-6 space-y-6">
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.14em] text-black/60 dark:text-white/60">
              Top Recommendation · Option #{recommendedOption.optionId} · {recommendedOption.riskLabel} Protection
            </p>
            <h3 className="text-3xl sm:text-4xl font-extralight text-black dark:text-white tracking-[-0.03em]">
              {recommendedOption.durationLabel} Coverage Window
            </h3>
          </div>

          {/* Plain Statement of Risk (M3-AP02) */}
          <div className="border-l-2 border-black dark:border-white pl-4 space-y-1">
            <p className="text-sm font-medium text-black dark:text-white">
              Estimated {deficitPct} chance rainfall is below {formatRainfall(recommendedOption.triggerMm)}
            </p>
            <p className="text-xs text-black/65 dark:text-white/65 leading-relaxed max-w-3xl">
              {recommendation.rationale}
            </p>
          </div>

          {/* Key Parametric Metrics Grid (open, no boxes) */}
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 border-y border-black/10 dark:border-white/10 py-6">
            <div>
              <span className="text-[10px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                Deficit Risk
              </span>
              <p className="mt-1 text-3xl font-extralight tabular-nums text-black dark:text-white">
                {deficitPct}
              </p>
              <p className="text-[11px] text-black/50 dark:text-white/50">probability_below_trigger</p>
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                Rainfall Trigger
              </span>
              <p className="mt-1 text-3xl font-extralight tabular-nums text-black dark:text-white">
                {formatRainfall(recommendedOption.triggerMm)}
              </p>
              <p className="text-[11px] text-black/50 dark:text-white/50">Strictly below (&lt;)</p>
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                Fixed Payout
              </span>
              <p className="mt-1 text-3xl font-extralight tabular-nums text-black dark:text-white">
                {formatRtt(recommendedOption.payoutRtt.toString(), 0)}
              </p>
              <p className="text-[11px] text-black/50 dark:text-white/50">Simulated RTT Tokens</p>
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                Suggested Start
              </span>
              <p className="mt-1 text-2xl font-extralight tabular-nums text-black dark:text-white">
                {recommendation.suggested_start_date}
              </p>
              <p className="text-[11px] text-black/50 dark:text-white/50">Stage alignment</p>
            </div>
          </div>

          {/* Action CTA */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-6">
              <Link
                href={`${ROUTES.ENROLL}?option=${recommendedOption.optionId}${
                  suggestedStartUnix ? `&suggestedStart=${suggestedStartUnix}` : ""
                }`}
                className="inline-flex items-center justify-center bg-black dark:bg-white px-6 py-3 text-xs font-medium tracking-wide text-white dark:text-black hover:opacity-85 transition-opacity focus:outline-none"
              >
                Select Recommended Option &amp; Pre-fill Date &rarr;
              </Link>

              <button
                type="button"
                onClick={() => setShowComparison(!showComparison)}
                className="border-b border-black/40 dark:border-white/40 pb-1 text-xs font-medium text-black dark:text-white hover:border-black dark:hover:border-white transition-colors cursor-pointer"
              >
                {showComparison ? "Hide Comparison" : "Compare All Options (M3-AP03)"}
              </button>
            </div>

            <p className="text-[11px] text-black/50 dark:text-white/50">
              * Clicking above pre-fills the enrollment terms. You can review or adjust parameters before submitting. No transaction is initiated automatically (M3-AP07).
            </p>
          </div>
        </div>
      )}

      {/* Comparative Evaluation List Across All Options */}
      {showComparison && (
        <div className="border-t border-black/15 dark:border-white/15 pt-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-black/10 dark:border-white/10">
            <div>
              <h3 className="text-base font-light text-black dark:text-white">
                Comparative Deficit Probability Across All Options (M3-AP03)
              </h3>
              <p className="text-xs text-black/60 dark:text-white/60 mt-0.5">
                Estimated probability of seasonal rainfall falling strictly below each option&apos;s trigger threshold.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowComparison(false)}
              className="text-xs text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="divide-y divide-black/10 dark:divide-white/10 overflow-x-auto">
            {recommendation.options.map((optApp) => {
              const opt = catalogue.find((c) => c.optionId === optApp.option_id);
              if (!opt) return null;
              const isSelected = opt.optionId === recommendation.recommended_option_id;

              return (
                <div
                  key={opt.optionId}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-4"
                >
                  <div className="min-w-[200px]">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="text-xs font-medium text-black dark:text-white">
                        Option #{opt.optionId}
                      </span>
                      <span className="text-[11px] uppercase tracking-[0.12em] text-black/60 dark:text-white/60">
                        {opt.isDemo ? "Demo (2h)" : opt.riskLabel}
                      </span>
                      {isSelected && (
                        <span className="text-[10px] uppercase tracking-[0.14em] font-semibold text-black dark:text-white">
                          · AI Top Pick
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-black/60 dark:text-white/60 tabular-nums">
                      {formatDuration(opt.durationSeconds)} · Trigger: {formatRainfall(opt.triggerMm)} · Payout: {opt.payoutRtt} RTT
                    </div>
                  </div>

                  <div className="flex-1 max-w-xs">
                    {optApp.applicable && optApp.probability_below_trigger !== null ? (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-black/55 dark:text-white/55 text-[11px]">Deficit Probability</span>
                          <span className="font-medium tabular-nums text-black dark:text-white">
                            {formatProbability(optApp.probability_below_trigger)}
                          </span>
                        </div>
                        <div className="h-[2px] w-full bg-black/15 dark:bg-white/15 overflow-hidden">
                          <div
                            className="h-full bg-black dark:bg-white"
                            style={{
                              width: `${Math.round(optApp.probability_below_trigger * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-black/50 dark:text-white/50 italic">
                        {optApp.reason || "Not applicable for seasonal models"}
                      </div>
                    )}
                  </div>

                  <div className="flex-shrink-0">
                    <Link
                      href={`${ROUTES.ENROLL}?option=${opt.optionId}${
                        suggestedStartUnix ? `&suggestedStart=${suggestedStartUnix}` : ""
                      }`}
                      className={
                        isSelected
                          ? "inline-block bg-black dark:bg-white text-white dark:text-black px-4 py-2 text-xs font-medium hover:opacity-85 transition-opacity"
                          : "inline-block border-b border-black/40 dark:border-white/40 pb-0.5 text-xs text-black dark:text-white hover:border-black dark:hover:border-white transition-colors"
                      }
                    >
                      {isSelected ? "Select Pick" : `Select #${opt.optionId}`}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Expandable Note on Model Limitations */}
      <details className="border-t border-black/10 dark:border-white/10 pt-4 text-xs text-black/65 dark:text-white/65">
        <summary className="cursor-pointer font-medium text-black dark:text-white hover:opacity-75">
          Model Limitations &amp; Agricultural Methodology (RPD M3-AP09)
        </summary>
        <div className="mt-3 space-y-2 text-black/65 dark:text-white/65 leading-relaxed pt-2 text-[11px]">
          <p>
            <strong className="font-medium text-black dark:text-white">Methodology:</strong> Recommendations are derived by aligning the selected crop&apos;s critical growth stage window (40-70 DAS pegging &amp; pod formation for Groundnut) with historical precipitation data sourced from ECMWF ERA5 reanalysis archives (1950&ndash;2024).
          </p>
          <p>
            <strong className="font-medium text-black dark:text-white">Statistical Baseline:</strong> In this evaluation build ({recommendation.model_name} v{recommendation.model_version}), probabilities reflect calibrated Random Forest ensemble distributions across duration windows.
          </p>
          <p>
            <strong className="font-medium text-black dark:text-white">Key Limitations:</strong> Extreme anomalous climate events, microclimatic variations, and unseasonable localized weather patterns may deviate from long-term projections. Option 0 (2-hour Demo) is strictly intended for smart contract testing and is permanently excluded from agricultural AI recommendations.
          </p>
          <p>
            <strong className="font-medium text-black dark:text-white">Authority Reminder:</strong> AI estimates are non-binding and advisory. Only the smart contract evaluates real-time oracle rainfall reports to decide claim settlement and eligibility.
          </p>
        </div>
      </details>
    </div>
  );
}
