"use client";

/**
 * app/dashboard/page.tsx – Farmer Dashboard (/dashboard)
 *
 * Flat black-and-white line theme shared with the landing page:
 * hairline rules instead of cards, thin type, isometric line illustrations.
 * - 100% preservation of wallet state, mock adapters, and contract calls (M3-D01 to M3-D05).
 */

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useWallet } from "@/lib/wallet/walletContext";
import { shortenAddress, formatRtt } from "@/lib/utils/formatters";
import { ROUTES } from "@/lib/utils/constants";
import { getPoliciesForOwner } from "@/lib/contract/contractHelpers";
import { OnChainPolicy } from "@/lib/mock/mockPolicies";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import ErrorNotice from "@/components/shared/ErrorNotice";
import PolicyCard from "@/components/policies/PolicyCard";
import { IsoStyles, Tone } from "@/components/landing/iso";
import { FarmArt, CatalogueArt, PolicyArt, OracleArt, TriggerArt, PayoutArt, LedgerArt } from "@/components/landing/IsoArt";
import ScrollReveal from "@/components/shared/ScrollReveal";
export default function DashboardPage() {
  const {
    status,
    address,
    chainName,
    rttBalance,
    balanceLoading,
    error,
    connect,
  } = useWallet();

  const [policies, setPolicies] = useState<OnChainPolicy[]>([]);
  const [loadingPolicies, setLoadingPolicies] = useState<boolean>(false);
  const [policyError, setPolicyError] = useState<string | null>(null);

  // Fetch policies for connected owner (M3-D01)
  const fetchPolicies = useCallback(async () => {
    if (!address) {
      setPolicies([]);
      return;
    }

    try {
      setLoadingPolicies(true);
      setPolicyError(null);
      const results = await getPoliciesForOwner(address);
      setPolicies(results);
    } catch (err: unknown) {
      console.error("Failed to load policies for owner:", err);
      setPolicyError("Could not retrieve policies from the contract.");
    } finally {
      setLoadingPolicies(false);
    }
  }, [address]);

  useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  const connected = (status === "connected" || status === "wrong_network") && address;
  const rule = "border-t border-black/20 dark:border-white/20";
  const h2 = "text-3xl font-extralight tracking-[-0.03em] sm:text-4xl";
  const btn = "inline-block bg-neutral-950 px-7 py-3.5 text-sm font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 cursor-pointer";
  const btn2 = "inline-block border border-black/30 px-7 py-3.5 text-sm font-semibold hover:border-black dark:border-white/30 dark:hover:border-white cursor-pointer";

  return (
    <div className="mx-auto max-w-6xl px-6 py-14 sm:py-20">
      <IsoStyles />

      {/* Header */}
      <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Decentralized rainfall risk protocol</p>
          <h1 className="mt-4 text-5xl font-extralight leading-[1.05] tracking-[-0.045em] sm:text-7xl">Farmer dashboard</h1>
          <p className="mt-6 max-w-xl text-base font-light leading-7 text-neutral-600 dark:text-neutral-300">
            Weather shortfall cover from ERA5 reanalysis, a Chainlink CRE workflow and automatic EVM settlement.
          </p>
        </div>
        <p className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
          <span className="h-1.5 w-1.5 rounded-full bg-neutral-950 dark:bg-white" /> System operational
        </p>
      </header>

      {/* Wallet */}
      <ScrollReveal>
      <section className={`mt-16 ${rule} pt-10 grid gap-10 lg:grid-cols-[1fr_1.3fr]`}>
        <div>
          <h2 className={h2}>Wallet</h2>
          {!connected ? (
            <div className="mt-6">
              <p className="max-w-sm text-sm font-light leading-6 text-neutral-600 dark:text-neutral-300">
                Connect your wallet to see active cover, claim entitlements and enrol in crop protection.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button type="button" onClick={connect} className={btn}>Connect wallet</button>
                <a href="https://metamask.io/download/" target="_blank" rel="noopener noreferrer"
                  className="text-xs text-neutral-500 underline-offset-4 hover:underline dark:text-neutral-400">Get MetaMask &rarr;</a>
              </div>
              {error && <ErrorNotice message={error} className="mt-4 w-full" />}
            </div>
          ) : (
            <dl className="mt-6 text-sm">
              <div className={`${rule} flex justify-between py-4`}>
                <dt className="text-neutral-500 dark:text-neutral-400">Address</dt>
                <dd className="font-mono" title={address ?? undefined}>{shortenAddress(address as string, 6)}</dd>
              </div>
              <div className={`${rule} flex justify-between py-4`}>
                <dt className="text-neutral-500 dark:text-neutral-400">Network</dt>
                <dd>{chainName ?? "Localhost 8545"}</dd>
              </div>
              <div className={`${rule} py-6`}>
                <dt className="text-neutral-500 dark:text-neutral-400">Available balance</dt>
                <dd className="mt-2 text-5xl font-extralight tracking-[-0.04em] tabular-nums">
                  {balanceLoading ? "…" : formatRtt(rttBalance)}
                  <span className="ml-2 text-base tracking-normal text-neutral-500 dark:text-neutral-400">RTT</span>
                </dd>
                <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">Test tokens for premiums and payouts. No real value.</p>
              </div>
            </dl>
          )}
        </div>

        <div>
          <h2 className={h2}>How it settles</h2>
          <p className="mt-6 max-w-lg text-sm font-light leading-6 text-neutral-600 dark:text-neutral-300">
            No loss adjuster. Verified rainfall is reported on-chain and the contract pays when the total falls below your trigger.
          </p>
          <ol className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              [OracleArt, "1", "Weather data", "ERA5 archive"],
              [LedgerArt, "2", "Chainlink CRE", "Consensus report"],
              [TriggerArt, "3", "Contract", "Deficit trigger"],
              [PayoutArt, "4", "Payout", "Immediate transfer"],
            ].map(([Art, n, t, d]) => {
              const A = Art as React.ComponentType<{ tone?: Tone; className?: string }>;
              return (
                <li key={n as string} className="pt-3 border-t border-black/15 dark:border-white/15">
                  <Dual Art={A} />
                  <p className="mt-2 text-[11px] text-black/55 dark:text-white/55">{n as string}</p>
                  <p className="text-sm font-light text-black dark:text-white">{t as string}</p>
                  <p className="text-xs text-black/55 dark:text-white/55">{d as string}</p>
                </li>
              );
            })}
          </ol>
          <p className="mt-5 text-xs text-neutral-500 dark:text-neutral-400">Rule: cumulative rainfall below the trigger pays the full amount.</p>
        </div>
      </section>
      </ScrollReveal>

      {/* Launchpads */}
      <ScrollReveal>
      <section aria-labelledby="actions-heading" className={`mt-20 ${rule} pt-10`}>
        <h2 id="actions-heading" className={h2}>Where to next</h2>
        <ul className="mt-10">
          <Launch href={ROUTES.PROFILE} Art={FarmArt} n="01" title="Farm profile" text="Add coordinates, crop and sowing date for calibrated AI advice." />
          <Launch href={ROUTES.CATALOGUE} Art={CatalogueArt} n="02" title="Policy catalogue" text="The 13 fixed options, 30 to 120 days, with Random Forest advice." />
          <Launch href={ROUTES.HISTORY} Art={LedgerArt} n="03" title="History" text="Enrolments, rainfall reports and claim payouts for your wallet." />
        </ul>
      </section>
      </ScrollReveal>

      {/* Policies */}
      <ScrollReveal>
      <section aria-labelledby="policies-heading" className={`mt-20 ${rule} pt-10`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="policies-heading" className={h2}>
              Policies{policies.length > 0 && <span className="ml-3 text-base tracking-normal text-neutral-500 dark:text-neutral-400">{policies.length}</span>}
            </h2>
            <p className="mt-3 text-sm font-light text-neutral-600 dark:text-neutral-300">Contracts registered to your connected wallet.</p>
          </div>
          <button type="button" onClick={fetchPolicies} disabled={loadingPolicies} className={`${btn2} self-start disabled:opacity-50`}>
            {loadingPolicies ? "Syncing…" : "Refresh"}
          </button>
        </div>

        {policyError && <ErrorNotice message={policyError} className="mt-6" />}

        <div className="mt-10">
          {loadingPolicies ? (
            <div className="py-16 text-center"><LoadingSpinner message="Querying on-chain policy registry…" /></div>
          ) : policies.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {policies.map((policy) => <PolicyCard key={policy.policyId} policy={policy} />)}
            </div>
          ) : (
            <div className="grid items-center gap-8 py-6 md:grid-cols-2">
              <div>
                <h3 className="text-2xl font-extralight tracking-[-0.02em]">No policies yet</h3>
                <p className="mt-4 max-w-sm text-sm font-light leading-6 text-neutral-600 dark:text-neutral-300">
                  Set up your farm profile for AI advice, or pick an option straight from the catalogue.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href={ROUTES.CATALOGUE} className={btn}>Browse catalogue</Link>
                  <Link href={ROUTES.PROFILE} className={btn2}>Set up profile</Link>
                </div>
              </div>
              <Dual Art={PolicyArt} />
            </div>
          )}
        </div>
      </section>
      </ScrollReveal>
    </div>
  );
}

/** Renders an illustration in the right tone for each theme without needing the theme in JS */
function Dual({ Art }: { Art: React.ComponentType<{ tone?: Tone; className?: string }> }) {
  return (
    <>
      <Art tone="light" className="block h-auto w-full dark:hidden" />
      <Art tone="dark" className="hidden h-auto w-full dark:block" />
    </>
  );
}

function Launch({ href, Art, n, title, text }: {
  href: string; Art: React.ComponentType<{ tone?: Tone; className?: string }>; n: string; title: string; text: string;
}) {
  return (
    <li className="border-t border-black/20 first:border-t-0 dark:border-white/20">
      <Link href={href} className="group grid grid-cols-[88px_1fr] items-center gap-6 py-6 sm:grid-cols-[140px_1fr_auto]">
        <div className="opacity-90 group-hover:opacity-100"><Dual Art={Art} /></div>
        <div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">{n}</p>
          <h3 className="mt-1 text-2xl font-extralight tracking-[-0.02em]">{title}</h3>
          <p className="mt-1 max-w-md text-sm font-light text-neutral-600 dark:text-neutral-300">{text}</p>
        </div>
        <span className="hidden text-sm sm:block">Open &rarr;</span>
      </Link>
    </li>
  );
}
