"use client";

/**
 * PolicyCard.tsx
 * Editorial borderless monochrome policy summary item — no boxes, no amber text.
 */

import React, { useMemo } from "react";
import Link from "next/link";
import { formatUnits } from "ethers";
import { OnChainPolicy } from "@/lib/mock/mockPolicies";
import { getStatusForPolicy } from "@/lib/contract/policyStatus";
import {
  formatDuration,
  formatRainfall,
  formatRtt,
  formatUnixTimestamp,
} from "@/lib/utils/formatters";
import { ROUTES, RTT_DECIMALS } from "@/lib/utils/constants";
import StatusBadge from "@/components/shared/StatusBadge";
import { IconPolicy } from "@/components/shared/Icons";

interface PolicyCardProps {
  policy: OnChainPolicy;
}

export default function PolicyCard({ policy }: PolicyCardProps) {
  const status = useMemo(() => getStatusForPolicy(policy), [policy]);

  const latDeg = (policy.latitudeE6 / 1_000_000).toFixed(4);
  const lonDeg = (policy.longitudeE6 / 1_000_000).toFixed(4);
  const payoutFormatted = formatRtt(formatUnits(policy.payoutAmount, RTT_DECIMALS), 0);
  const durationSeconds = policy.endTime - policy.startTime;

  return (
    <div className="flex flex-col justify-between border-t border-black/15 dark:border-white/15 pt-6 pb-4 text-black dark:text-white group">
      <div>
        {/* Top Header: ID & Status */}
        <div className="flex items-start justify-between gap-2 pb-4 border-b border-black/10 dark:border-white/10">
          <div>
            <span className="text-[11px] uppercase tracking-[0.12em] text-black/55 dark:text-white/55">
              Policy #{policy.policyId}
            </span>
            <h3 className="mt-1 text-base font-light text-black dark:text-white flex items-center gap-1.5">
              <IconPolicy className="h-4 w-4 flex-shrink-0" />
              <span>
                {policy.optionId === 0
                  ? "Demo Policy (2 Hours)"
                  : `Option #${policy.optionId} (${formatDuration(durationSeconds)})`}
              </span>
            </h3>
          </div>
          <StatusBadge code={status.code} label={status.label} size="sm" />
        </div>

        {/* Location & Coordinates */}
        <div className="mt-3.5 flex items-center gap-1.5 text-xs text-black/65 dark:text-white/65">
          <svg
            className="h-3.5 w-3.5 text-black dark:text-white flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.75}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.75}
              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <span className="tabular-nums text-black dark:text-white">
            {latDeg}°, {lonDeg}°
          </span>
        </div>

        {/* Metrics (open grid, no inner box, pure monochrome) */}
        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-black/10 dark:border-white/10 pt-4 text-xs">
          <div>
            <span className="text-[10px] uppercase tracking-[0.12em] text-black/55 dark:text-white/55">
              Rainfall Trigger
            </span>
            <p className="text-base font-light tabular-nums text-black dark:text-white mt-0.5">
              {formatRainfall(policy.thresholdMm)}
            </p>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.12em] text-black/55 dark:text-white/55">
              Payout Target
            </span>
            <p className="text-base font-light tabular-nums text-black dark:text-white mt-0.5">
              {payoutFormatted} <span className="text-[11px] text-black/55 dark:text-white/55">RTT</span>
            </p>
          </div>
          <div className="col-span-2 pt-2 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-[11px] text-black/60 dark:text-white/60">
            <span className="text-[10px] uppercase tracking-[0.12em]">Window</span>
            <span className="tabular-nums text-black dark:text-white">
              {formatUnixTimestamp(policy.startTime)} &rarr; {formatUnixTimestamp(policy.endTime)}
            </span>
          </div>
        </div>

        {/* Status Description */}
        <p className="mt-3.5 text-xs text-black/60 dark:text-white/60 line-clamp-2 leading-relaxed">
          {status.description}
        </p>
      </div>

      {/* CTA Footer */}
      <div className="mt-5 pt-2">
        <Link
          href={ROUTES.POLICY(policy.policyId)}
          className={
            status.canClaim
              ? "inline-block bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 text-xs font-medium tracking-wide hover:opacity-85 transition-opacity"
              : "inline-flex items-center gap-1.5 text-xs font-medium tracking-wide text-black dark:text-white border-b border-black/40 dark:border-white/40 pb-1 hover:border-black dark:hover:border-white transition-colors"
          }
        >
          {status.canClaim ? "Claim Payout →" : "View Telemetry & Details →"}
        </Link>
      </div>
    </div>
  );
}
