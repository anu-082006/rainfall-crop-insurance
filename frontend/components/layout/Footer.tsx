"use client";

/**
 * Footer.tsx
 * Classic, open, borderless AgriShield footer matching the landing page aesthetic.
 * Pure white text in dark mode, pure black text in light mode — no enclosing boxes or pill badges.
 */

import React from "react";
import Link from "next/link";
import { ROUTES } from "@/lib/utils/constants";
import { Logo } from "@/components/brand/Logo";

export default function Footer() {
  return (
    <footer className="mt-auto bg-transparent py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="pt-8 border-t border-black/10 dark:border-white/15">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">

            {/* Brand & Mission */}
            <div className="space-y-3">
              <div className="flex items-baseline gap-3">
                <Logo className="text-black dark:text-white" markClass="h-6 w-6" wordClass="text-[18px]" />
                <span className="text-[11px] uppercase tracking-[0.16em] text-black/55 dark:text-white/55">
                  Parametric DApp
                </span>
              </div>
              <p className="text-xs text-black/65 dark:text-white/65 max-w-md leading-relaxed">
                Decentralized rainfall-deficit crop protection. Automated payouts executed solely via verified Chainlink CRE weather reports and on-chain smart contracts.
              </p>
            </div>

            {/* System Telemetry (open typographic list, no boxes or colored dots) */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] text-black/70 dark:text-white/70">
              <span>Chainlink CRE: Online</span>
              <span aria-hidden="true" className="opacity-30">·</span>
              <span>Weather: ERA5 / Open-Meteo</span>
              <span aria-hidden="true" className="opacity-30">·</span>
              <span>Contract: Chain ID 31337</span>
            </div>

            {/* Footer links */}
            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs text-black/70 dark:text-white/70">
              <Link href={ROUTES.DASHBOARD} className="hover:text-black dark:hover:text-white transition-colors focus:outline-none">
                Dashboard
              </Link>
              <Link href={ROUTES.PROFILE} className="hover:text-black dark:hover:text-white transition-colors focus:outline-none">
                Farm Profile
              </Link>
              <Link href={ROUTES.CATALOGUE} className="hover:text-black dark:hover:text-white transition-colors focus:outline-none">
                Catalogue
              </Link>
              <Link href={ROUTES.HISTORY} className="hover:text-black dark:hover:text-white transition-colors focus:outline-none">
                Audit History
              </Link>
            </nav>
          </div>

          <div className="mt-8 pt-6 border-t border-black/10 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between text-[11px] text-black/50 dark:text-white/50 gap-2">
            <p>© 2026 AgriShield Parametric Protocol. Academic &amp; Demonstration Sandbox.</p>
            <p>
              Parametric risk score reflects historical climatology and does not guarantee future rainfall.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
