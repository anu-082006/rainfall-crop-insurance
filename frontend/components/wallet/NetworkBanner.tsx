"use client";

/**
 * NetworkBanner.tsx
 * Monochrome wrong-network alert strip (M3-W02).
 */

import React from "react";
import { useWallet } from "@/lib/wallet/walletContext";
import { CHAIN_NAME, CHAIN_ID, MOCK_MODE } from "@/lib/utils/constants";

export default function NetworkBanner() {
  const { status, isCorrectNetwork, chainName, switchNetwork } = useWallet();

  if (MOCK_MODE) return null;
  if (status !== "wrong_network" && isCorrectNetwork) return null;
  if (status === "disconnected" || status === "no_metamask" || status === "connecting") return null;
  if (isCorrectNetwork) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-4 border-b border-black/20 dark:border-white/20 bg-white dark:bg-black px-4 py-2.5 text-xs text-black dark:text-white"
    >
      <div className="flex items-center gap-2">
        <svg
          className="h-4 w-4 flex-shrink-0 text-black dark:text-white"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.75}
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.008v.008H12v-.008z"
          />
        </svg>
        <span>
          Wrong network detected: <strong className="font-medium">{chainName ?? `Chain ${CHAIN_ID}`}</strong>. Switch to{" "}
          <strong className="font-medium">{CHAIN_NAME}</strong> (ID: {CHAIN_ID}) to enable contract interactions.
        </span>
      </div>

      <button
        onClick={switchNetwork}
        className="flex-shrink-0 bg-black dark:bg-white text-white dark:text-black px-3.5 py-1.5 text-xs font-medium hover:opacity-85 transition-opacity focus:outline-none cursor-pointer"
      >
        Switch to {CHAIN_NAME}
      </button>
    </div>
  );
}
