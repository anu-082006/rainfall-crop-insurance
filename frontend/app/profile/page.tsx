"use client";

/**
 * app/profile/page.tsx
 * Screen 1: Farmer Profile (M3-PR01 to M3-PR04).
 * Editorial borderless monochrome layout: pure black text in light mode, pure white in dark mode.
 */

import React from "react";
import Link from "next/link";
import ProfileForm from "@/components/profile/ProfileForm";
import { ROUTES } from "@/lib/utils/constants";
import { IconFarm } from "@/components/shared/Icons";

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10 text-black dark:text-white">
      {/* Page Header & Breadcrumb */}
      <header className="space-y-4">
        <nav className="text-xs text-black/55 dark:text-white/55">
          <Link href={ROUTES.DASHBOARD} className="hover:text-black dark:hover:text-white transition-colors">
            Dashboard
          </Link>{" "}
          <span className="mx-1.5 opacity-40">/</span>
          <span className="text-black dark:text-white">Farmer Profile</span>
        </nav>

        <p className="inline-flex items-center gap-2 text-xs tracking-wide text-black/60 dark:text-white/60">
          <IconFarm className="h-4 w-4" />
          <span>AI Calibration &amp; Farm Context</span>
        </p>

        <h1 className="text-4xl sm:text-5xl font-extralight tracking-[-0.03em] text-black dark:text-white">
          Farmer Profile
        </h1>
        <p className="text-sm font-light text-black/65 dark:text-white/65 max-w-2xl leading-relaxed">
          Configure your farm location coordinates, primary crop, and sowing date to enable calibrated AI risk advisory recommendations.
        </p>
      </header>

      {/* Main Profile Form */}
      <div className="border-t border-black/15 dark:border-white/15 pt-8">
        <ProfileForm />
      </div>
    </div>
  );
}
