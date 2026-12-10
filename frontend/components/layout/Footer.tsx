"use client";

/**
 * Footer.tsx
 * Editorial 3-column monochrome footer:
 * - Zero boxes, zero pill badges, zero awkward text wrapping.
 * - Pure black text in light mode, pure white text in dark mode.
 */

import React from "react";
import Link from "next/link";
import { ROUTES } from "@/lib/utils/constants";
import { Logo } from "@/components/brand/Logo";
import ScrollReveal from "@/components/shared/ScrollReveal";

const FOOTER_LINKS = [
  { href: "/", label: "Home" },
  { href: ROUTES.DASHBOARD, label: "Dashboard" },
  { href: ROUTES.PROFILE, label: "Farm Profile" },
  { href: ROUTES.CATALOGUE, label: "Catalogue" },
  { href: ROUTES.HISTORY, label: "Audit History" },
];

export default function Footer() {
  return (
    <footer className="mt-auto bg-transparent text-black dark:text-white">
      <div className="mx-auto max-w-6xl px-6 pt-16 pb-12">
        <ScrollReveal>
        <div className="border-t border-black/15 dark:border-white/15 pt-12">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-[1.6fr_0.9fr_1.1fr]">
            {/* Column 1: Brand & Mission */}
            <div className="space-y-4">
              <Link
                href="/"
                aria-label="AgriShield home"
                className="inline-flex items-center text-black dark:text-white hover:opacity-80 transition-opacity"
              >
                <Logo markClass="h-7 w-7" wordClass="text-[20px]" />
              </Link>
              <p className="text-[11px] uppercase tracking-[0.2em] text-black/50 dark:text-white/50">
                Parametric Rainfall Protocol
              </p>
              <p className="max-w-sm text-xs font-light leading-6 text-black/65 dark:text-white/65">
                Decentralized rainfall-deficit crop protection. Automated payouts executed solely via verified Chainlink CRE weather reports and on-chain smart contracts.
              </p>
            </div>

            {/* Column 2: Navigation */}
            <nav aria-label="Footer navigation" className="space-y-4">
              <p className="text-[10px] uppercase tracking-[0.2em] text-black/45 dark:text-white/45">
                Navigation
              </p>
              <ul className="flex flex-col gap-2.5 text-xs font-light">
                {FOOTER_LINKS.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-block text-black/75 dark:text-white/75 hover:text-black dark:hover:text-white transition-colors underline-offset-4 hover:underline"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Column 3: Infrastructure */}
            <div className="space-y-4">
              <p className="text-[10px] uppercase tracking-[0.2em] text-black/45 dark:text-white/45">
                Infrastructure
              </p>
              <dl className="space-y-2.5 text-xs font-light">
                <div className="flex items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-2.5">
                  <dt className="text-black/50 dark:text-white/50">Oracle</dt>
                  <dd className="inline-flex items-center gap-2 text-black dark:text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-black dark:bg-white" aria-hidden="true" />
                    <span>Chainlink CRE · Online</span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-2.5">
                  <dt className="text-black/50 dark:text-white/50">Weather</dt>
                  <dd className="text-black dark:text-white">ERA5 / Open-Meteo</dd>
                </div>
                <div className="flex items-center justify-between gap-4 pb-1">
                  <dt className="text-black/50 dark:text-white/50">Contract</dt>
                  <dd className="tabular-nums text-black dark:text-white">Chain ID 31337</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Bottom Legal / Academic Line */}
          <div className="mt-12 pt-6 border-t border-black/10 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] font-light text-black/50 dark:text-white/50">
            <p>© 2026 AgriShield Parametric Protocol. Academic &amp; Demonstration Sandbox.</p>
            <p>Parametric risk score reflects historical climatology and does not guarantee future rainfall.</p>
          </div>
        </div>
        </ScrollReveal>
      </div>
    </footer>
  );
}
