"use client";

/**
 * WalletButton.tsx
 * Minimal, borderless, pure monochrome wallet control.
 * Preserves all state logic, hydration protection, and direct MetaMask connection flows.
 */

import React, { useEffect, useState } from "react";
import { useWallet } from "@/lib/wallet/walletContext";
import { shortenAddress, formatRtt } from "@/lib/utils/formatters";

export default function WalletButton() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const {
    status,
    address,
    chainName,
    rttBalance,
    balanceLoading,
    error,
    isMetaMaskInstalled,
    connect,
    disconnect,
  } = useWallet();

  // Pre-hydration placeholder
  if (!mounted) {
    return (
      <div className="flex flex-col items-end gap-1">
        <button
          type="button"
          disabled
          className="bg-black dark:bg-white px-4 py-2 text-xs font-medium text-white dark:text-black opacity-90 cursor-default"
        >
          Connect Wallet
        </button>
      </div>
    );
  }

  // MetaMask not initially detected
  if (!isMetaMaskInstalled) {
    return (
      <div className="flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={connect}
          className="bg-black dark:bg-white px-4 py-2 text-xs font-medium text-white dark:text-black hover:opacity-85 transition-opacity focus:outline-none cursor-pointer"
        >
          Connect Wallet
        </button>
        {error && (
          <p className="text-[10px] text-black/75 dark:text-white/75 max-w-[210px] text-right">{error}</p>
        )}
      </div>
    );
  }

  // Connected — open, borderless monochrome telemetry strip
  if (status === "connected" || status === "wrong_network") {
    return (
      <div className="flex items-center gap-3 text-xs text-black dark:text-white whitespace-nowrap shrink-0">
        <div className="hidden lg:flex items-center gap-1.5">
          <span className="text-black/55 dark:text-white/55">RTT</span>
          <span className="font-medium tabular-nums">
            {balanceLoading ? "…" : formatRtt(rttBalance)}
          </span>
        </div>

        <span className="hidden lg:inline opacity-25" aria-hidden="true">|</span>

        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-black dark:bg-white shrink-0" aria-hidden="true" />
          <span className="font-medium tabular-nums">{shortenAddress(address ?? "")}</span>
          {chainName && (
            <span className="hidden xl:inline text-[11px] text-black/55 dark:text-white/55">
              · {chainName}
            </span>
          )}
        </div>

        <button
          onClick={disconnect}
          title="Disconnect wallet"
          className="text-black/55 dark:text-white/55 hover:text-black dark:hover:text-white transition-colors focus:outline-none cursor-pointer"
          aria-label="Disconnect wallet"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      </div>
    );
  }

  // Connecting
  if (status === "connecting") {
    return (
      <button
        disabled
        className="bg-black/70 dark:bg-white/70 px-4 py-2 text-xs font-medium text-white dark:text-black cursor-wait"
      >
        <span className="flex items-center gap-2">
          <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <span>Connecting…</span>
        </span>
      </button>
    );
  }

  // Disconnected (default)
  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={connect}
        className="bg-black dark:bg-white px-4 py-2 text-xs font-medium text-white dark:text-black hover:opacity-85 transition-opacity focus:outline-none cursor-pointer"
      >
        Connect Wallet
      </button>
      {error && (
        <p className="text-[10px] text-black/75 dark:text-white/75 max-w-[200px] text-right">{error}</p>
      )}
    </div>
  );
}
