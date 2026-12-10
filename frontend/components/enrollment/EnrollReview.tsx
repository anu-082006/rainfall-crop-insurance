"use client";

/**
 * EnrollReview.tsx
 * Pure black/white monochrome enrollment review with 2x2 bordered metric grid (zero overflow, zero grey fills).
 */

import React from "react";
import Link from "next/link";
import { CatalogueOption } from "@/lib/mock/mockCatalogue";
import { FarmerProfile } from "@/lib/profile/profileStorage";
import {
  formatDuration,
  formatRainfall,
  formatRtt,
  formatUnixTimestamp,
  shortenAddress,
} from "@/lib/utils/formatters";
import {
  calculatePreviewEndTime,
  formatUtcDateTime,
} from "@/lib/utils/dateHelpers";
import { CONTRACT_ADDRESS, MOCK_MODE, ROUTES } from "@/lib/utils/constants";

interface EnrollReviewProps {
  option: CatalogueOption;
  startTime: number;
  profile: FarmerProfile | null;
  walletConnected: boolean;
  walletAddress: string | null;
  isWrongNetwork: boolean;
  isValidStartTime: boolean;
  isEnrolling: boolean;
  onConfirm: () => void;
}

export default function EnrollReview({
  option,
  startTime,
  profile,
  walletConnected,
  walletAddress,
  isWrongNetwork,
  isValidStartTime,
  isEnrolling,
  onConfirm,
}: EnrollReviewProps) {
  const previewEndTime = startTime > 0 ? calculatePreviewEndTime(startTime, option.durationSeconds) : 0;
  const latE6 = profile ? Math.round(profile.latitude * 1_000_000) : null;
  const lonE6 = profile ? Math.round(profile.longitude * 1_000_000) : null;

  const canSubmit =
    walletConnected &&
    !isWrongNetwork &&
    profile !== null &&
    isValidStartTime &&
    !isEnrolling;

  return (
    <div className="space-y-8 text-black dark:text-white">
      {/* 1. Policy Terms Summary — crisp 2x2 white/black bordered grid, zero grey fills */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-black/15 dark:border-white/15 pb-3">
          <div className="flex items-baseline gap-3">
            <h3 className="text-base font-medium text-black dark:text-white">
              Selected Policy Option #{option.optionId}
            </h3>
            <span className="text-[11px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
              {option.riskLabel}
            </span>
          </div>
          <Link
            href={ROUTES.CATALOGUE}
            className="text-xs border-b border-black/40 dark:border-white/40 pb-0.5 text-black dark:text-white hover:border-black dark:hover:border-white transition-colors"
          >
            Change Option
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="border border-black/20 dark:border-white/25 bg-white dark:bg-black p-4">
            <span className="block text-[10px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Duration</span>
            <p className="mt-1.5 text-lg font-light text-black dark:text-white tabular-nums">
              {formatDuration(option.durationSeconds)}
            </p>
          </div>

          <div className="border border-black/20 dark:border-white/25 bg-white dark:bg-black p-4">
            <span className="block text-[10px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Trigger Threshold</span>
            <p className="mt-1.5 text-lg font-light text-black dark:text-white tabular-nums">
              {formatRainfall(option.triggerMm)}
            </p>
          </div>

          <div className="border border-black/20 dark:border-white/25 bg-white dark:bg-black p-4">
            <span className="block text-[10px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Guaranteed Payout</span>
            <p className="mt-1.5 text-lg font-light text-black dark:text-white tabular-nums">
              {formatRtt(option.payoutRtt.toString(), 0)}
            </p>
          </div>

          <div className="border border-black/20 dark:border-white/25 bg-white dark:bg-black p-4">
            <span className="block text-[10px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Premium Cost</span>
            <p className="mt-1.5 text-lg font-light text-black dark:text-white">0 RTT (Free)</p>
          </div>
        </div>

        <p className="text-[11px] text-black/55 dark:text-white/55 leading-relaxed">
          * Policy triggers, durations, and payout amounts are fixed by the on-chain smart contract catalogue and cannot be customized.
        </p>
      </div>

      {/* 2. Coverage Window & Computed End Date Preview (M3-E02) */}
      <div className="border-t border-black/15 dark:border-white/15 pt-6 space-y-4">
        <div>
          <h3 className="text-sm font-medium text-black dark:text-white">Coverage Window Preview</h3>
          <p className="text-xs text-black/60 dark:text-white/60 mt-0.5">
            The smart contract computes the official on-chain end time from the start time and duration.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="border border-black/20 dark:border-white/25 bg-white dark:bg-black p-4">
            <span className="text-[10px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Start Time</span>
            {startTime > 0 ? (
              <div className="mt-1.5">
                <p className="text-xs font-medium tabular-nums text-black dark:text-white">
                  {formatUtcDateTime(startTime)}
                </p>
                <p className="text-[11px] text-black/55 dark:text-white/55 tabular-nums mt-0.5">
                  Local: {formatUnixTimestamp(startTime)}
                </p>
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-black dark:text-white">Please select a start date above</p>
            )}
          </div>

          <div className="border border-black/20 dark:border-white/25 bg-white dark:bg-black p-4">
            <span className="text-[10px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
              Preview End Time
            </span>
            {previewEndTime > 0 ? (
              <div className="mt-1.5">
                <p className="text-xs font-medium tabular-nums text-black dark:text-white">
                  {formatUtcDateTime(previewEndTime)}
                </p>
                <p className="text-[11px] text-black/55 dark:text-white/55 tabular-nums mt-0.5">
                  Local: {formatUnixTimestamp(previewEndTime)}
                </p>
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-black/50 dark:text-white/50">—</p>
            )}
          </div>
        </div>

        <div className="border-l-2 border-black/30 dark:border-white/30 pl-4 text-xs text-black/65 dark:text-white/65">
          <strong className="font-medium text-black dark:text-white">Smart Contract Execution Notice:</strong> The on-chain end time is computed as{" "}
          <code className="font-medium text-black dark:text-white">startTime + durationSeconds</code>. Rainfall oracle reports are submitted only after this coverage window ends.
        </div>
      </div>

      {/* 3. Farm Location & Crop (from Farmer Profile) */}
      <div className="border-t border-black/15 dark:border-white/15 pt-6 space-y-4">
        <div className="flex items-center justify-between pb-2">
          <h3 className="text-sm font-medium text-black dark:text-white">Farmer Farm Profile</h3>
          <Link
            href={ROUTES.PROFILE}
            className="text-xs border-b border-black/40 dark:border-white/40 pb-0.5 text-black dark:text-white hover:border-black dark:hover:border-white transition-colors"
          >
            Edit Profile
          </Link>
        </div>

        {profile ? (
          <div className="grid grid-cols-2 gap-4">
            <div className="border border-black/20 dark:border-white/25 bg-white dark:bg-black p-4">
              <span className="text-[10px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Latitude</span>
              <p className="mt-1 text-sm font-light tabular-nums text-black dark:text-white">
                {profile.latitude.toFixed(6)}°
              </p>
              <span className="text-[10px] text-black/50 dark:text-white/50 tabular-nums">({latE6} E6)</span>
            </div>

            <div className="border border-black/20 dark:border-white/25 bg-white dark:bg-black p-4">
              <span className="text-[10px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Longitude</span>
              <p className="mt-1 text-sm font-light tabular-nums text-black dark:text-white">
                {profile.longitude.toFixed(6)}°
              </p>
              <span className="text-[10px] text-black/50 dark:text-white/50 tabular-nums">({lonE6} E6)</span>
            </div>

            <div className="border border-black/20 dark:border-white/25 bg-white dark:bg-black p-4">
              <span className="text-[10px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Insured Crop</span>
              <p className="mt-1 text-sm font-light capitalize text-black dark:text-white">{profile.crop}</p>
            </div>

            <div className="border border-black/20 dark:border-white/25 bg-white dark:bg-black p-4">
              <span className="text-[10px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Sowing Date</span>
              <p className="mt-1 text-sm font-light tabular-nums text-black dark:text-white">{profile.sowingDate}</p>
            </div>
          </div>
        ) : (
          <div className="border border-black/20 dark:border-white/25 bg-white dark:bg-black p-4 text-xs text-black/75 dark:text-white/75">
            <p className="font-medium text-black dark:text-white">No Farmer Profile Saved</p>
            <p className="mt-1 text-black/60 dark:text-white/60">
              You must save your farm coordinates and crop before enrolling in a policy.
            </p>
            <Link
              href={ROUTES.PROFILE}
              className="mt-3 inline-block bg-black dark:bg-white text-white dark:text-black px-4 py-2 text-xs font-medium hover:opacity-85 transition-opacity"
            >
              Complete Profile Now &rarr;
            </Link>
          </div>
        )}
      </div>

      {/* 4. Option 0 Demo Notice */}
      {option.isDemo && (
        <div className="border-l-2 border-black/30 dark:border-white/30 pl-4 text-xs text-black/70 dark:text-white/70">
          <p className="font-medium text-black dark:text-white">Demo Mode Policy (Option 0)</p>
          <p className="mt-1 leading-relaxed">
            Option 0 is a 2-hour demonstration policy designed for testing oracle reports and payouts during review. It is not an operational insurance policy and provides no real financial risk coverage.
          </p>
        </div>
      )}

      {/* 5. Mandatory Disclaimers (M3-E07) & Mock Status */}
      <div className="space-y-3">
        <div className="border-l-2 border-black/30 dark:border-white/30 pl-4 text-xs text-black/70 dark:text-white/70 leading-relaxed">
          <strong className="font-medium text-black dark:text-white">Mandatory Disclosure (M3-E07):</strong> RTT (Rainfall Test Tokens) are simulated test tokens with no real financial value. No premium is charged to enroll in AgriShield policies.
        </div>

        {(MOCK_MODE || !CONTRACT_ADDRESS) && (
          <div className="border-l-2 border-black/30 dark:border-white/30 pl-4 text-xs text-black/70 dark:text-white/70 leading-relaxed">
            <strong className="font-medium text-black dark:text-white">Sandbox Mode Active:</strong> This enrollment transaction will be executed via the in-browser mock contract adapter.
          </div>
        )}
      </div>

      {/* 6. Action & Guard Error Notices (M3-E06) */}
      <div className="pt-2">
        {!walletConnected && (
          <p className="mb-3 text-center text-xs font-medium text-black dark:text-white">
            Please connect your MetaMask wallet using the button in the top navigation to enroll.
          </p>
        )}

        {walletConnected && isWrongNetwork && (
          <p className="mb-3 text-center text-xs font-medium text-black dark:text-white">
            Wrong network detected. Please switch your wallet to Anvil Local (Chain ID 31337).
          </p>
        )}

        {walletConnected && !isWrongNetwork && !profile && (
          <p className="mb-3 text-center text-xs font-medium text-black dark:text-white">
            Profile required: Save your farm coordinates before submitting an enrollment.
          </p>
        )}

        {walletConnected && !isWrongNetwork && profile && !isValidStartTime && (
          <p className="mb-3 text-center text-xs font-medium text-black dark:text-white">
            Please select a valid future start date aligned to the contract rules above.
          </p>
        )}

        <button
          type="button"
          onClick={onConfirm}
          disabled={!canSubmit}
          className={`w-full py-4 text-xs font-medium uppercase tracking-[0.14em] transition-opacity focus:outline-none ${
            canSubmit
              ? "bg-black dark:bg-white text-white dark:text-black hover:opacity-85 cursor-pointer"
              : "cursor-not-allowed border border-black/20 dark:border-white/20 text-black/35 dark:text-white/35 bg-transparent"
          }`}
        >
          {isEnrolling
            ? "Submitting Enrollment..."
            : option.isDemo
            ? "Confirm & Enroll Demo Policy #0"
            : `Confirm & Enroll Option #${option.optionId}`}
        </button>

        {walletAddress && (
          <p className="mt-3 text-center text-xs text-black/55 dark:text-white/55 tabular-nums">
            Enrolling with connected wallet: <span className="text-black dark:text-white font-medium">{shortenAddress(walletAddress)}</span>
          </p>
        )}
      </div>
    </div>
  );
}
