"use client";

/**
 * MockDataBanner.tsx
 * Minimal monochrome status strip shown when MOCK_MODE is active.
 */

import React from "react";
import { MOCK_MODE } from "@/lib/utils/constants";

export default function MockDataBanner() {
  if (!MOCK_MODE) return null;

  return (
    <div
      role="status"
      aria-label="Mock data active"
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-black/10 dark:border-white/10 px-4 py-1.5 text-center text-[11px] text-black/70 dark:text-white/70"
    >
      <span>SIMULATION MODE ACTIVE — Illustrative testnet data. No real financial tokens used.</span>
      <span className="opacity-35" aria-hidden="true">·</span>
      <span className="text-black dark:text-white">NEXT_PUBLIC_MOCK_MODE=true</span>
    </div>
  );
}
