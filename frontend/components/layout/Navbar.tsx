"use client";

/**
 * Navbar.tsx
 * Classic, chic, borderless navigation bar:
 * - Free-standing menu links with an animated sliding underline indicator.
 * - Pure black (#000000) text in light mode, pure white (#FFFFFF) text in dark mode.
 * - No boxes, pills, or rigid borders around navigation items.
 */

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import WalletButton from "@/components/wallet/WalletButton";
import { useTheme } from "@/lib/theme/themeContext";
import { ROUTES } from "@/lib/utils/constants";
import { Logo } from "@/components/brand/Logo";

const NAV_LINKS = [
  { href: "/",              label: "Home" },
  { href: ROUTES.DASHBOARD, label: "Dashboard" },
  { href: ROUTES.PROFILE,   label: "My Profile" },
  { href: ROUTES.CATALOGUE, label: "Catalogue" },
  { href: ROUTES.HISTORY,   label: "History" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const navListRef = useRef<HTMLUListElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });

  const activeHref = NAV_LINKS.find(({ href }) =>
    pathname === href || (href === ROUTES.DASHBOARD && pathname.startsWith("/policies/"))
  )?.href;

  const updateIndicator = () => {
    if (!activeHref || !navListRef.current) {
      setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const el = linkRefs.current[activeHref];
    if (!el) {
      setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const listRect = navListRef.current.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    setIndicator({
      left: elRect.left - listRect.left,
      width: elRect.width,
      visible: true,
    });
  };

  useLayoutEffect(() => {
    updateIndicator();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeHref, pathname]);

  useEffect(() => {
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeHref]);

  return (
    <header className="sticky top-0 z-40 floating-navbar">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8"
      >
        {/* Logo / app name */}
        <Link
          href="/"
          aria-label="AgriShield home"
          className="flex shrink-0 items-center text-black dark:text-white transition-opacity hover:opacity-80 focus:outline-none mr-4"
        >
          <Logo markClass="h-8 w-8" wordClass="text-[21px]" />
        </Link>

        {/* Desktop links — free-standing classic nav with animated sliding underline */}
        <ul
          ref={navListRef}
          className="relative hidden md:flex items-center gap-5 lg:gap-8 shrink-0"
          role="list"
        >
          {NAV_LINKS.map(({ href, label }) => {
            const isActive = activeHref === href;
            return (
              <li key={href} className="shrink-0">
                <Link
                  href={href}
                  ref={(node) => {
                    linkRefs.current[href] = node;
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-block whitespace-nowrap py-1.5 text-xs tracking-wide transition-opacity duration-200 focus:outline-none text-black dark:text-white ${
                    isActive
                      ? "opacity-100 font-medium"
                      : "opacity-60 hover:opacity-100 font-light"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}

          {/* Sliding active underline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-0.5 h-[1.5px] bg-black dark:bg-white transition-all duration-300 ease-out"
            style={{
              transform: `translateX(${indicator.left}px)`,
              width: `${indicator.width}px`,
              opacity: indicator.visible ? 1 : 0,
            }}
          />
        </ul>

        {/* Right side controls: Theme Toggle & Wallet Button */}
        <div className="hidden md:flex items-center gap-4">
          {/* Light / Dark Mode Toggle Button (borderless, monochrome) */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="flex h-8 w-8 items-center justify-center text-black dark:text-white opacity-75 hover:opacity-100 transition-opacity focus:outline-none cursor-pointer"
          >
            {theme === "dark" ? (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
              </svg>
            ) : (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
              </svg>
            )}
          </button>

          {/* Wallet button (desktop) */}
          <WalletButton />
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-8 w-8 items-center justify-center text-black dark:text-white opacity-80 hover:opacity-100"
          >
            {theme === "dark" ? (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
              </svg>
            ) : (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
              </svg>
            )}
          </button>

          <button
            className="p-1.5 text-black dark:text-white focus:outline-none"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="md:hidden bg-white dark:bg-black px-4 py-5 space-y-3 border-b border-black/10 dark:border-white/15">
          {NAV_LINKS.map(({ href, label }) => {
            const isActive = activeHref === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={`block py-1.5 text-sm text-black dark:text-white transition-opacity ${
                  isActive
                    ? "opacity-100 font-medium underline underline-offset-8 decoration-[1.5px]"
                    : "opacity-60 hover:opacity-100 font-light"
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
