"use client";

/**
 * app/enroll/page.tsx
 *
 * Full Enrollment Flow implementation (M3-E01 through M3-E08):
 * - Selecting an insurance option from the catalogue (via URL query param ?option=ID or direct dropdown)
 * - Future start date selection with full-hour (Option 0) and whole-day UTC (Options 1–12) rules
 * - AI recommendation start date pre-fill support (M3-E08)
 * - Validation guards: wallet connection, correct network, saved farmer profile (M3-E06)
 * - Complete enrollment summary with computed end time preview (M3-E02, M3-E03)
 * - Confirmation step before submitting on-chain transaction
 * - Submits via contractHelpers.enrollPolicy (with mock adapter fallback)
 * - Full transaction lifecycle indicator: submitting, pending, confirmed with extracted policyId, failed (M3-E04, M3-E05)
 * - Strict adherence to RPD Version 2.0: user cannot customize triggers/duration/payout, test token disclaimer (M3-E07)
 *
 * Upgraded to InsurTech Bento Grid dark theme with Geist typography and glowing neon accents.
 */

import React, { Suspense, useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { BrowserProvider, type JsonRpcSigner } from "ethers";
import { useWallet } from "@/lib/wallet/walletContext";
import { getCatalogue, enrollPolicy } from "@/lib/contract/contractHelpers";
import { CatalogueOption } from "@/lib/mock/mockCatalogue";
import { loadProfile, FarmerProfile } from "@/lib/profile/profileStorage";
import {
  getNextFullHourUnix,
  getNextUtcDayUnix,
  validateStartTime,
} from "@/lib/utils/dateHelpers";
import { mapContractError } from "@/lib/contract/errorMapper";
import { ROUTES } from "@/lib/utils/constants";
import StartDatePicker from "@/components/enrollment/StartDatePicker";
import EnrollReview from "@/components/enrollment/EnrollReview";
import TxStatus, { TxDetails } from "@/components/enrollment/TxStatus";
import { IconPolicy, IconEnroll } from "@/components/shared/Icons";

function EnrollContent() {
  const searchParams = useSearchParams();
  const optionParam = searchParams.get("option");
  const suggestedStartParam = searchParams.get("suggestedStart");

  const { status, address } = useWallet();
  const isConnected = status === "connected";
  const isWrongNetwork = status === "wrong_network";

  const [catalogue, setCatalogue] = useState<CatalogueOption[]>([]);
  const [selectedOptionId, setSelectedOptionId] = useState<number | null>(
    optionParam !== null ? parseInt(optionParam, 10) : 0,
  );
  const [startTime, setStartTime] = useState<number>(0);
  const [profile, setProfile] = useState<FarmerProfile | null>(null);
  const [loadingCatalogue, setLoadingCatalogue] = useState<boolean>(true);
  const [tx, setTx] = useState<TxDetails>({ step: "idle" });

  // Optional AI suggested start date from query params (M3-E08)
  const aiSuggestedDate = useMemo(() => {
    if (!suggestedStartParam) return undefined;
    const parsed = parseInt(suggestedStartParam, 10);
    return isNaN(parsed) || parsed <= 0 ? undefined : parsed;
  }, [suggestedStartParam]);

  // Load catalogue on mount
  useEffect(() => {
    let mounted = true;
    getCatalogue()
      .then((opts) => {
        if (mounted) {
          setCatalogue(opts);
          setLoadingCatalogue(false);
        }
      })
      .catch((err) => {
        console.error("Failed to load catalogue:", err);
        if (mounted) setLoadingCatalogue(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Update selectedOptionId if URL query changes
  useEffect(() => {
    if (optionParam !== null) {
      const parsed = parseInt(optionParam, 10);
      if (!isNaN(parsed)) {
        setSelectedOptionId(parsed);
      }
    }
  }, [optionParam]);

  // Load profile whenever connected wallet address changes
  useEffect(() => {
    if (address) {
      const stored = loadProfile(address);
      setProfile(stored);
    } else {
      setProfile(null);
    }
  }, [address]);

  // Active option object
  const selectedOption = useMemo(() => {
    if (selectedOptionId === null || catalogue.length === 0) return null;
    return catalogue.find((o) => o.optionId === selectedOptionId) || null;
  }, [selectedOptionId, catalogue]);

  // Initialize or adjust start time when option changes
  useEffect(() => {
    if (!selectedOption) return;

    // If an AI suggested date is provided and valid, use it
    if (aiSuggestedDate) {
      setStartTime(aiSuggestedDate);
      return;
    }

    // Default to the next valid boundary:
    // Option 0 (Demo): next full hour
    // Options 1–12 (Standard): tomorrow at 00:00:00 UTC
    if (selectedOption.isDemo) {
      setStartTime(getNextFullHourUnix());
    } else {
      setStartTime(getNextUtcDayUnix());
    }
  }, [selectedOption, aiSuggestedDate]);

  // Validation of chosen start time
  const startTimeValidation = useMemo(() => {
    if (!selectedOption || !startTime) return { isValid: false };
    return validateStartTime(startTime, selectedOption.isDemo);
  }, [selectedOption, startTime]);

  // Handler for blockchain submission (M3-E04)
  const handleConfirmEnroll = async () => {
    if (!selectedOption || !profile || !isConnected || isWrongNetwork) {
      return;
    }

    const freshValidation = validateStartTime(startTime, selectedOption.isDemo);
    if (!freshValidation.isValid) {
      setTx({
        step: "failed",
        error: {
          title: "Invalid Start Time",
          message: freshValidation.error || "Coverage start time must be in the future.",
          isUserRejection: false,
        },
      });
      return;
    }

    try {
      setTx({ step: "submitting" });

      let signer: JsonRpcSigner | null = null;
      if (typeof window !== "undefined" && window.ethereum) {
        try {
          const provider = new BrowserProvider(window.ethereum);
          signer = await provider.getSigner();
        } catch {
          // In mock mode or fallback, proceed with callerAddress
        }
      }

      const latE6 = Math.round(profile.latitude * 1_000_000);
      const lonE6 = Math.round(profile.longitude * 1_000_000);

      const result = await enrollPolicy(
        selectedOption.optionId,
        startTime,
        latE6,
        lonE6,
        signer,
        address || undefined,
      );

      setTx({
        step: "confirmed",
        txHash: result.transactionHash,
        blockNumber: result.blockNumber,
        policyId: result.policyId,
      });
    } catch (err: unknown) {
      console.error("Enrollment error:", err);
      const mapped = mapContractError(err);
      setTx({
        step: "failed",
        error: mapped,
      });
    }
  };

  const handleResetTx = () => {
    setTx({ step: "idle" });
  };

  if (loadingCatalogue) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-neutral-500 border-t-transparent" />
          <p className="mt-4 text-sm font-mono text-slate-400">Loading policy terms from catalogue...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10 text-black dark:text-white">
      {/* Page Heading & Breadcrumb */}
      <header className="space-y-4">
        <nav className="text-xs text-black/55 dark:text-white/55">
          <Link href={ROUTES.DASHBOARD} className="hover:text-black dark:hover:text-white transition-colors">
            Dashboard
          </Link>{" "}
          <span className="mx-1.5 opacity-40">/</span>
          <Link href={ROUTES.CATALOGUE} className="hover:text-black dark:hover:text-white transition-colors">
            Catalogue
          </Link>{" "}
          <span className="mx-1.5 opacity-40">/</span>
          <span className="text-black dark:text-white">Review &amp; Enroll</span>
        </nav>

        <p className="inline-flex items-center gap-2 text-xs text-black/60 dark:text-white/60">
          <IconPolicy className="h-4 w-4" />
          <span>Parametric Smart Contract Enrollment</span>
        </p>

        <h1 className="text-4xl sm:text-5xl font-extralight tracking-[-0.03em] text-black dark:text-white flex items-center gap-3">
          <IconEnroll className="h-8 w-8" />
          <span>Review &amp; Enroll Policy</span>
        </h1>
        <p className="text-sm font-light text-black/65 dark:text-white/65">
          Configure coverage start time, review terms and confirm your smart contract policy.
        </p>
      </header>

      {/* Option Selector Dropdown */}
      <div className="border-t border-black/15 dark:border-white/15 pt-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <label htmlFor="option-select" className="text-[11px] uppercase tracking-[0.14em] text-black/60 dark:text-white/60">
              Select Catalogue Option
            </label>
            <p className="text-xs text-black/55 dark:text-white/55 mt-1">
              Choose from the 13 fixed contract options (Option 0 Demo or Options 1–12 Seasonal)
            </p>
          </div>
          <select
            id="option-select"
            value={selectedOptionId ?? ""}
            disabled={tx.step === "submitting" || tx.step === "pending"}
            onChange={(e) => {
              setSelectedOptionId(Number(e.target.value));
              setTx({ step: "idle" });
            }}
            className="border-b border-black/30 dark:border-white/30 bg-transparent px-1 py-2 text-sm text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white cursor-pointer"
          >
            {catalogue.map((opt) => (
              <option key={opt.optionId} value={opt.optionId} className="bg-white dark:bg-black text-black dark:text-white">
                {opt.isDemo ? "[DEMO 2H] " : `[${opt.riskLabel.toUpperCase()}] `}
                Option #{opt.optionId} &mdash; Trigger: {opt.triggerMm} mm | Payout: {opt.payoutRtt} RTT
              </option>
            ))}
          </select>
        </div>
      </div>

      {!selectedOption ? (
        <div className="border-t border-black/15 dark:border-white/15 py-12 text-center">
          <p className="text-xl font-extralight text-black dark:text-white">Invalid Policy Option</p>
          <p className="mt-2 text-xs text-black/65 dark:text-white/65">
            The requested policy option ID was not found in the smart contract catalogue.
          </p>
          <Link
            href={ROUTES.CATALOGUE}
            className="mt-5 inline-block bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 text-xs font-medium hover:opacity-85 transition-opacity"
          >
            Browse Catalogue &rarr;
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 border-t border-black/15 dark:border-white/15 pt-8">
          {/* Left Column: Step 1 - Start Date Configuration */}
          <div className="space-y-8 lg:col-span-6">
            <div>
              <div className="border-b border-black/10 dark:border-white/10 pb-4">
                <p className="text-[11px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                  Step 1 of 2
                </p>
                <h2 className="mt-1 text-2xl font-extralight text-black dark:text-white">
                  Select Coverage Start Date
                </h2>
                <p className="mt-1 text-xs text-black/60 dark:text-white/60">
                  {selectedOption.isDemo
                    ? "Option 0 requires a full-hour start time strictly in the future."
                    : "Standard seasonal policies start at 00:00:00 UTC on whole-day boundaries."}
                </p>
              </div>

              <div className="mt-6">
                <StartDatePicker
                  isDemo={selectedOption.isDemo}
                  value={startTime}
                  onChange={(val) => {
                    setStartTime(val);
                    if (tx.step === "failed") setTx({ step: "idle" });
                  }}
                  aiSuggestedDate={aiSuggestedDate}
                  disabled={tx.step === "submitting" || tx.step === "pending"}
                />
              </div>
            </div>

            {/* Profile Check */}
            <div className="border-t border-black/10 dark:border-white/10 pt-6">
              <h3 className="text-[11px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                Farmer Profile Status
              </h3>
              {profile ? (
                <div className="mt-3 text-xs text-black/70 dark:text-white/70 space-y-1">
                  <p>
                    Farm Location:{" "}
                    <span className="font-medium tabular-nums text-black dark:text-white">{profile.latitude.toFixed(4)}°, {profile.longitude.toFixed(4)}°</span>
                  </p>
                  <p>
                    Crop:{" "}
                    <span className="capitalize font-medium text-black dark:text-white">{profile.crop}</span>{" "}
                    <span className="text-black/55 dark:text-white/55 tabular-nums">(Sown: {profile.sowingDate})</span>
                  </p>
                  <p className="pt-2 text-black dark:text-white font-medium flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-black dark:bg-white" />
                    Profile is ready for on-chain submission
                  </p>
                </div>
              ) : (
                <div className="mt-3 text-xs text-black/75 dark:text-white/75">
                  <p className="font-medium text-black dark:text-white">Profile missing for connected wallet.</p>
                  <p className="mt-1 text-black/60 dark:text-white/60">
                    Please configure your farm coordinates and crop before enrolling.
                  </p>
                  <Link
                    href={ROUTES.PROFILE}
                    className="mt-3 inline-block border-b border-black dark:border-white pb-0.5 font-medium text-black dark:text-white hover:opacity-75"
                  >
                    Go to Profile Setup &rarr;
                  </Link>
                </div>
              )}
            </div>

            {/* Transaction Lifecycle Status (M3-E04, M3-E05) */}
            <TxStatus tx={tx} onReset={handleResetTx} />
          </div>

          {/* Right Column: Step 2 - Review Summary & Confirm */}
          <div className="space-y-6 lg:col-span-6">
            <div>
              <div className="border-b border-black/10 dark:border-white/10 pb-4">
                <p className="text-[11px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                  Step 2 of 2
                </p>
                <h2 className="mt-1 text-2xl font-extralight text-black dark:text-white">
                  Enrollment Review &amp; Confirmation
                </h2>
                <p className="mt-1 text-xs text-black/60 dark:text-white/60">
                  Verify terms, coverage window preview, and submit transaction to the smart contract.
                </p>
              </div>

              <div className="mt-6">
                <EnrollReview
                  option={selectedOption}
                  startTime={startTime}
                  profile={profile}
                  walletConnected={isConnected}
                  walletAddress={address}
                  isWrongNetwork={isWrongNetwork}
                  isValidStartTime={startTimeValidation.isValid}
                  isEnrolling={tx.step === "submitting" || tx.step === "pending"}
                  onConfirm={handleConfirmEnroll}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function EnrollPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-neutral-500 border-t-transparent" />
            <p className="mt-4 text-sm font-mono text-slate-400">Loading enrollment review...</p>
          </div>
        </div>
      }
    >
      <EnrollContent />
    </Suspense>
  );
}
