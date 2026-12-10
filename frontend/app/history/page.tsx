"use client";

/**
 * app/history/page.tsx
 *
 * Screen 8: Transaction & Event History (M3-H01, M3-H02).
 * Upgraded to InsurTech Bento Grid dark theme with Geist typography and glowing accents.
 *
 * Requirements:
 * - Query and index PolicyEnrolled, RainfallReportAccepted, and ClaimPaid events
 * - Clear disclosure distinguishing mock event logs from live on-chain history
 * - Filter and display transaction details, blocks, amounts, and hashes
 * - Direct navigation to policy detail pages (/policies/[id])
 * - Loading, empty, disconnected-wallet, and error states
 */

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { BrowserProvider } from "ethers";
import { useWallet } from "@/lib/wallet/walletContext";
import { getEventHistory, ContractEventItem } from "@/lib/contract/eventIndexer";
import { CONTRACT_ADDRESS, MOCK_MODE, ROUTES } from "@/lib/utils/constants";
import { shortenAddress } from "@/lib/utils/formatters";
import HistoryTable from "@/components/history/HistoryTable";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import ErrorNotice from "@/components/shared/ErrorNotice";
import { IconLedger, IconWallet, IconEmpty } from "@/components/shared/Icons";

export default function HistoryPage() {
  const { address, status, connect } = useWallet();
  const isConnected = status === "connected";

  const [events, setEvents] = useState<ContractEventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showSandboxBanner, setShowSandboxBanner] = useState<boolean>(true);

  const loadData = useCallback(async () => {
    if (!address) {
      setEvents([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let provider: BrowserProvider | undefined = undefined;
      if (typeof window !== "undefined" && window.ethereum) {
        provider = new BrowserProvider(window.ethereum);
      }

      const items = await getEventHistory(address, provider);
      setEvents(items);
    } catch (err: unknown) {
      console.error("Error loading transaction history:", err);
      const msg = err instanceof Error ? err.message : "Failed to load transaction history.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10 text-black dark:text-white">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <p className="inline-flex items-center gap-2 text-xs text-black/60 dark:text-white/60">
            <IconLedger className="h-4 w-4" />
            <span>On-Chain Audit Trail</span>
            <span className="opacity-35">·</span>
            <span>EVM Ledger</span>
          </p>
          <h1 className="text-4xl sm:text-5xl font-extralight tracking-[-0.03em] text-black dark:text-white">
            Transaction History
          </h1>
          <p className="text-sm font-light text-black/65 dark:text-white/65">
            On-chain ledger of policy creations, oracle rainfall reports, and claim payout settlements.
          </p>
        </div>

        {isConnected && address && (
          <div className="flex items-center gap-5 text-xs">
            <span className="text-black/65 dark:text-white/65 tabular-nums">
              Wallet: <strong className="font-medium text-black dark:text-white">{shortenAddress(address, 5)}</strong>
            </span>
            <button
              type="button"
              onClick={loadData}
              className="border-b border-black/40 dark:border-white/40 pb-0.5 text-xs font-medium text-black dark:text-white hover:border-black dark:hover:border-white transition-colors cursor-pointer"
              title="Refresh transaction history"
            >
              ↻ Refresh
            </button>
          </div>
        )}
      </div>

      {/* ── Mock Mode Disclosure Banner (RPD Appendix A.3) ──────────── */}
      {(MOCK_MODE || !CONTRACT_ADDRESS) && showSandboxBanner && (
        <div className="border-t border-black/15 dark:border-white/15 pt-5 text-xs text-black/75 dark:text-white/75 flex items-start justify-between gap-4">
          <div>
            <p className="font-medium text-black dark:text-white">Demonstration Sandbox Audit Trail</p>
            <p className="mt-1 text-black/65 dark:text-white/65 leading-relaxed">
              Displaying simulated contract events for testing. When connected to a live deployed smart contract, transactions and oracle payouts are indexed directly from EVM logs via <code>queryFilter()</code>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSandboxBanner(false)}
            className="text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white text-xs px-1 py-0.5 transition-colors cursor-pointer"
            title="Dismiss notice"
            aria-label="Dismiss notice"
          >
            ✕
          </button>
        </div>
      )}

      {/* ── Disconnected Wallet State ───────────────────────────────── */}
      {!isConnected ? (
        <div className="border-t border-black/15 dark:border-white/15 py-16 text-center">
          <div className="mx-auto mb-4 flex items-center justify-center text-black dark:text-white">
            <IconWallet className="h-10 w-10" />
          </div>
          <h3 className="mt-4 text-xl font-extralight text-black dark:text-white">Wallet Connection Required</h3>
          <p className="mt-2 text-xs text-black/65 dark:text-white/65 max-w-sm mx-auto">
            Connect your MetaMask wallet to view your personal policy enrollment and transaction history.
          </p>
          <div className="mt-6">
            <button
              type="button"
              onClick={connect}
              className="bg-black dark:bg-white text-white dark:text-black hover:opacity-85 px-6 py-3 text-xs font-medium tracking-wide transition-opacity cursor-pointer"
            >
              Connect Wallet
            </button>
          </div>
        </div>
      ) : loading ? (
        /* ── Loading State ─────────────────────────────────────────── */
        <div className="py-24">
          <LoadingSpinner message="Indexing transaction history and contract events..." centered size="lg" />
        </div>
      ) : error ? (
        /* ── Error State ───────────────────────────────────────────── */
        <div className="space-y-4 border-t border-black/15 dark:border-white/15 pt-8">
          <ErrorNotice
            title="Failed to Load Transaction History"
            message={error}
            variant="error"
          />
          <button
            type="button"
            onClick={loadData}
            className="bg-black dark:bg-white text-white dark:text-black hover:opacity-85 px-5 py-2.5 text-xs font-medium transition-opacity cursor-pointer"
          >
            Retry Loading History
          </button>
        </div>
      ) : events.length === 0 ? (
        /* ── Empty State ───────────────────────────────────────────── */
        <div className="border-t border-black/15 dark:border-white/15 py-16 text-center">
          <div className="mx-auto mb-4 flex items-center justify-center text-black dark:text-white">
            <IconEmpty className="h-12 w-12" />
          </div>
          <p className="text-xl font-extralight text-black dark:text-white">No Transactions Found</p>
          <p className="mt-2 text-xs text-black/65 dark:text-white/65 max-w-sm mx-auto">
            No policy enrollments or claim settlements have been recorded for this wallet address yet.
          </p>
          <div className="mt-6">
            <Link
              href={ROUTES.CATALOGUE}
              className="inline-flex bg-black dark:bg-white text-white dark:text-black hover:opacity-85 px-5 py-2.5 text-xs font-medium transition-opacity"
            >
              Browse Policy Catalogue &rarr;
            </Link>
          </div>
        </div>
      ) : (
        /* ── Active History Table ───────────────────────────────────── */
        <div className="border-t border-black/15 dark:border-white/15 pt-6">
          <HistoryTable events={events} />
        </div>
      )}
    </div>
  );
}
