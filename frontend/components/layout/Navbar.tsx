"use client";

/**
 * Navbar.tsx
 * App-wide navigation bar styled in modern borderless floating aesthetic:
 * - Shadowy floating elevation without rigid borders.
 * - Primary Green #0a0a0a brand accents.
 * - Light Mode (#FFFFFF) / Dark Mode (#000000) interactive theme toggle button.
 * - Preserves all routes and wallet integration.
 */

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import WalletButton from "@/components/wallet/WalletButton";
import { useTheme } from "@/lib/theme/themeContext";
import { ROUTES } from "@/lib/utils/constants";
import { Logo } from "@/components/brand/Logo";

const NAV_LINKS = [
  { href: ROUTES.DASHBOARD, label: "Dashboard" },
  { href: ROUTES.PROFILE,   label: "My Profile" },
  { href: ROUTES.CATALOGUE, label: "Catalogue" },
  { href: ROUTES.HISTORY,   label: "History" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 floating-navbar">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
      >
        {/* Logo / app name */}
        <Link
          href="/"
          aria-label="AgriShield home"
          className="flex items-center text-slate-900 transition-opacity hover:opacity-90 focus:outline-none dark:text-white"
        >
          <Logo markClass="h-9 w-9" wordClass="h-6" />
        </Link>

        {/* Desktop links (Floating minimal pills) */}
        <ul className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-slate-100/80 dark:bg-[#0D1218] shadow-inner" role="list">
          {NAV_LINKS.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-xl px-4 py-1.5 text-xs font-semibold transition-all duration-200 focus:outline-none ${
                    isActive
                      ? "bg-white dark:bg-neutral-300 text-slate-950 dark:text-white shadow-sm dark:shadow-md"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-800/50"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Right side controls: Theme Toggle & Wallet Button */}
        <div className="hidden md:flex items-center gap-3">
          {/* Light / Dark Mode Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 dark:bg-[#0D1218] text-slate-700 dark:text-slate-300 shadow-sm hover:scale-105 active:scale-95 transition-all focus:outline-none"
          >
            {theme === "dark" ? (
              /* Sun icon for dark mode (click to go light) */
              <svg className="h-4 w-4 text-amber-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
              </svg>
            ) : (
              /* Moon icon for light mode (click to go dark) */
              <svg className="h-4 w-4 text-neutral-900" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
              </svg>
            )}
          </button>

          {/* Wallet button (desktop) */}
          <WalletButton />
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2">
          {/* Mobile Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 dark:bg-[#0D1218] text-slate-700 dark:text-slate-300"
          >
            {theme === "dark" ? (
              <svg className="h-4 w-4 text-amber-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
              </svg>
            ) : (
              <svg className="h-4 w-4 text-neutral-900" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
              </svg>
            )}
          </button>

          <button
            className="rounded-xl p-2 text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-[#0D1218] focus:outline-none"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="md:hidden bg-white/95 dark:bg-[#0B0F14]/95 backdrop-blur-2xl px-4 py-4 space-y-2 shadow-2xl">
          {NAV_LINKS.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={`block rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 shadow-md"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                }`}
              >
                {label}
              </Link>
            );
          })}
          <div className="pt-3">
            <WalletButton />
          </div>
        </div>
      )}
    </header>
  );
}
