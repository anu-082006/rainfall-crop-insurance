"use client";

/**
 * HistoryTable.tsx
 * Pure black/white monochrome event ledger — zero grey boxes, crisp underline filters and bordered copy controls.
 */

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ContractEventItem } from "@/lib/contract/eventIndexer";
import { formatUnixTimestamp, shortenTxHash } from "@/lib/utils/formatters";
import { ROUTES } from "@/lib/utils/constants";

interface HistoryTableProps {
  events: ContractEventItem[];
}

export default function HistoryTable({ events }: HistoryTableProps) {
  const [filterType, setFilterType] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const handleCopyHash = async (hash: string) => {
    try {
      await navigator.clipboard.writeText(hash);
      setCopiedHash(hash);
      setTimeout(() => setCopiedHash(null), 2000);
    } catch (err) {
      console.warn("Failed to copy transaction hash:", err);
    }
  };

  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      if (filterType !== "ALL" && evt.eventType !== filterType) return false;
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase().trim();
        const matchPolicy = evt.policyId.toString().includes(query);
        const matchHash = evt.transactionHash.toLowerCase().includes(query);
        const matchName = evt.eventName.toLowerCase().includes(query);
        if (!matchPolicy && !matchHash && !matchName) return false;
      }
      return true;
    });
  }, [events, filterType, searchQuery]);

  return (
    <div className="space-y-6 text-black dark:text-white">
      {/* ── Filters and Search Strip (pure monochrome, zero grey boxes) ─── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-black/15 dark:border-white/15 pb-5">
        <div className="flex flex-wrap items-center gap-6">
          <span className="text-[11px] uppercase tracking-[0.14em] text-black/50 dark:text-white/50">
            Event
          </span>
          {[
            { id: "ALL", label: "All Events" },
            { id: "ENROLLMENT", label: "Enrollments" },
            { id: "REPORT", label: "Oracle Reports" },
            { id: "CLAIM", label: "Claims Settled" },
          ].map((tab) => {
            const active = filterType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                className={`pb-1 text-xs transition-all cursor-pointer border-b ${
                  active
                    ? "border-black dark:border-white text-black dark:text-white font-medium opacity-100"
                    : "border-transparent text-black dark:text-white opacity-55 hover:opacity-100 font-light"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search Input (clean bottom hairline, zero grey fill) */}
        <div className="relative min-w-[240px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Policy ID or Tx..."
            className="w-full border-b border-black/35 dark:border-white/35 bg-transparent px-0 py-1.5 text-xs text-black dark:text-white placeholder-black/40 dark:placeholder-white/40 outline-none focus:border-black dark:focus:border-white"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-0 top-1.5 text-xs text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* ── Results Summary ────────────────────────────────────────────── */}
      <div className="flex items-center justify-between text-xs text-black/60 dark:text-white/60">
        <span>
          Showing <strong className="font-medium text-black dark:text-white">{filteredEvents.length}</strong> of {events.length} transactions
        </span>
        {(filterType !== "ALL" || searchQuery !== "") && (
          <button
            type="button"
            onClick={() => {
              setFilterType("ALL");
              setSearchQuery("");
            }}
            className="border-b border-black dark:border-white pb-0.5 text-black dark:text-white font-medium cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* ── Transactions Table ─────────────────────────────────────────── */}
      {filteredEvents.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-black/15 dark:divide-white/15 text-left text-xs">
            <thead className="text-[10px] uppercase tracking-[0.16em] text-black/55 dark:text-white/55">
              <tr>
                <th scope="col" className="py-3.5 pr-4 font-medium">Event Type</th>
                <th scope="col" className="py-3.5 px-4 font-medium">Policy ID</th>
                <th scope="col" className="py-3.5 px-4 font-medium">Activity &amp; Details</th>
                <th scope="col" className="py-3.5 px-4 font-medium">Block</th>
                <th scope="col" className="py-3.5 px-4 font-medium">Timestamp</th>
                <th scope="col" className="py-3.5 pl-4 font-medium">Transaction Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 dark:divide-white/10">
              {filteredEvents.map((evt) => {
                const isCopied = copiedHash === evt.transactionHash;
                const eventLabel =
                  evt.eventType === "ENROLLMENT"
                    ? "Policy Enrolled"
                    : evt.eventType === "REPORT"
                    ? "Oracle Report"
                    : evt.eventType === "CLAIM"
                    ? "Claim Paid"
                    : evt.eventName;

                return (
                  <tr key={evt.id} className="transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
                    <td className="whitespace-nowrap py-4 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] uppercase tracking-[0.1em] font-medium text-black dark:text-white">
                          {eventLabel}
                        </span>
                        {evt.isMock && (
                          <span className="border border-black/25 dark:border-white/25 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-black/65 dark:text-white/65">
                            MOCK
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="whitespace-nowrap py-4 px-4 tabular-nums">
                      <Link
                        href={ROUTES.POLICY(evt.policyId)}
                        className="font-medium text-black dark:text-white underline-offset-4 hover:underline"
                      >
                        Policy #{evt.policyId} &rarr;
                      </Link>
                    </td>

                    <td className="py-4 px-4">
                      <div className="max-w-md">
                        <p className="font-medium text-black dark:text-white">{evt.summary}</p>
                        <div className="mt-0.5 flex flex-wrap gap-3 text-[11px] text-black/60 dark:text-white/60 tabular-nums">
                          {evt.details.optionId !== undefined && <span>Option #{evt.details.optionId}</span>}
                          {evt.details.rainfallMm !== undefined && (
                            <span>Precipitation: {evt.details.rainfallMm} mm</span>
                          )}
                          {evt.details.amountRtt && (
                            <span className="font-medium text-black dark:text-white">
                              Payout: {evt.details.amountRtt} RTT
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap py-4 px-4 tabular-nums text-black/65 dark:text-white/65">
                      #{evt.blockNumber}
                    </td>

                    <td className="whitespace-nowrap py-4 px-4 tabular-nums text-black/65 dark:text-white/65">
                      {formatUnixTimestamp(evt.timestamp)}
                    </td>

                    <td className="whitespace-nowrap py-4 pl-4 tabular-nums">
                      <div className="flex items-center gap-3">
                        <span title={evt.transactionHash} className="text-black/70 dark:text-white/70">
                          {shortenTxHash(evt.transactionHash, 5)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyHash(evt.transactionHash)}
                          className={`border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                            isCopied
                              ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                              : "border-black/30 dark:border-white/30 text-black dark:text-white hover:border-black dark:hover:border-white"
                          }`}
                          title="Copy full transaction hash to clipboard"
                        >
                          {isCopied ? "✓ Copied" : "Copy"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="py-12 text-center text-black/65 dark:text-white/65">
          <p className="text-sm font-medium text-black dark:text-white">No transactions match your filter</p>
          <p className="mt-1 text-xs">Try switching event types or clearing your search term.</p>
          <button
            type="button"
            onClick={() => {
              setFilterType("ALL");
              setSearchQuery("");
            }}
            className="mt-4 border border-black/30 dark:border-white/30 px-4 py-2 text-xs text-black dark:text-white hover:border-black dark:hover:border-white transition-colors cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}
