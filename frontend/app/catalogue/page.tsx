"use client";

/**
 * app/catalogue/page.tsx
 *
 * Screen 2 & Screen 3: Policy Catalogue & AI Advisory (M3-C01 to M3-C04, M3-AP01 to AP07, M3-AP09).
 * Upgraded to InsurTech Bento Grid dark theme with Geist typography and neon accents.
 *
 * Requirements:
 * - Reads catalogue dynamically from contract or mock reader (never hardcoded in UI).
 * - Displays all 13 options with risk badges and duration filters.
 * - Prominently flags Option 0 as the Demo option (2 hours).
 * - Mounts AiRecommendationPanel (Screen 3) with AI advisory, deficit probabilities, and pre-fill CTA.
 * - Connects recommended option and probability indicators to CatalogueTable & OptionCard.
 */

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useWallet } from "@/lib/wallet/walletContext";
import { getCatalogue } from "@/lib/contract/contractHelpers";
import { CatalogueOption } from "@/lib/mock/mockCatalogue";
import { loadProfile, FarmerProfile } from "@/lib/profile/profileStorage";
import { RecommendResponse } from "@/lib/ai/aiClient";
import CatalogueTable from "@/components/catalogue/CatalogueTable";
import AiRecommendationPanel from "@/components/ai/AiRecommendationPanel";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import ErrorNotice from "@/components/shared/ErrorNotice";
import { ROUTES } from "@/lib/utils/constants";
import { IconCatalogue, IconFarm } from "@/components/shared/Icons";

export default function CataloguePage() {
  const { address } = useWallet();

  const [options, setOptions] = useState<CatalogueOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<FarmerProfile | null>(null);
  const [aiRecommendation, setAiRecommendation] = useState<RecommendResponse | null>(null);

  // Load catalogue data
  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const data = await getCatalogue();
        if (active) {
          setOptions(data);
        }
      } catch (err: unknown) {
        if (active) {
          const msg = err instanceof Error ? err.message : "Failed to load policy catalogue.";
          setError(msg);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, []);

  // Check and load connected wallet's saved profile
  useEffect(() => {
    if (address) {
      const p = loadProfile(address);
      setProfile(p);
    } else {
      setProfile(null);
    }
  }, [address]);

  // Map option_id -> probability_below_trigger for quick card lookup
  const probabilitiesMap = useMemo(() => {
    if (!aiRecommendation?.options) return undefined;
    const map: Record<number, number | null> = {};
    for (const opt of aiRecommendation.options) {
      map[opt.option_id] = opt.probability_below_trigger;
    }
    return map;
  }, [aiRecommendation]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12 text-black dark:text-white">
      {/* Page Title & Context Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
        <div className="space-y-3">
          <p className="inline-flex items-center gap-2 text-xs text-black/60 dark:text-white/60">
            <IconCatalogue className="h-4 w-4" />
            <span>On-Chain Catalogue</span>
            <span className="opacity-35">·</span>
            <span>13 Options</span>
            <span className="opacity-35">·</span>
            <span>Zero Premium (RTT)</span>
          </p>
          <h1 className="text-4xl sm:text-5xl font-extralight tracking-[-0.03em] text-black dark:text-white">
            Policy Catalogue
          </h1>
          <p className="text-sm font-light text-black/65 dark:text-white/65 max-w-2xl leading-relaxed">
            Choose from 13 fixed parametric crop insurance options. Coverage triggers and payouts are predetermined by the smart contract.
          </p>
        </div>

        {profile && (
          <div className="text-xs flex items-center gap-3 self-start sm:self-auto">
            <IconFarm className="h-5 w-5 text-black dark:text-white" />
            <div>
              <p className="text-black/55 dark:text-white/55">Insured Farm Profile</p>
              <p className="text-black dark:text-white font-medium">
                {profile.crop.toUpperCase()} &middot; {profile.latitude.toFixed(2)}°N, {profile.longitude.toFixed(2)}°E
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Profile Prompt Banner (if profile missing) */}
      {!profile && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t border-black/15 dark:border-white/15 pt-8">
          <div className="flex items-start gap-4">
            <IconFarm className="h-6 w-6 flex-shrink-0 text-black dark:text-white mt-0.5" />
            <div>
              <p className="text-base font-light text-black dark:text-white">
                Farmer profile not configured
              </p>
              <p className="text-xs text-black/65 dark:text-white/65 mt-1 leading-relaxed">
                Set up your coordinates and crop to unlock calibrated AI risk advisory and deficit probabilities.
              </p>
            </div>
          </div>
          <Link
            href={ROUTES.PROFILE}
            className="flex-shrink-0 inline-block bg-black dark:bg-white text-white dark:text-black hover:opacity-85 px-6 py-3 text-xs font-medium tracking-wide transition-opacity cursor-pointer"
          >
            Set Up Profile &rarr;
          </Link>
        </div>
      )}

      {/* ── Screen 3: AI Policy Recommendation Panel (M3-AP01 to M3-AP07, M3-AP09) ── */}
      <AiRecommendationPanel
        profile={profile}
        catalogue={options}
        onRecommendationLoaded={setAiRecommendation}
      />

      {/* ── Main Catalogue Grid (Screen 2 / M3-C01 to M3-C04) ────────────────────── */}
      {loading ? (
        <div className="py-24">
          <LoadingSpinner message="Reading policy catalogue from contract..." centered size="lg" />
        </div>
      ) : error ? (
        <ErrorNotice
          title="Could Not Load Policy Catalogue"
          message={error}
          variant="error"
        />
      ) : (
        <CatalogueTable
          options={options}
          recommendedOptionId={aiRecommendation?.recommended_option_id}
          probabilitiesMap={probabilitiesMap}
          suggestedStartDate={aiRecommendation?.suggested_start_date}
        />
      )}
    </div>
  );
}
