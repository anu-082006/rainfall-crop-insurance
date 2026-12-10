"use client";

/** Every catalogue option, with terms read through getCatalogue(). */
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getCatalogue } from "@/lib/contract/contractHelpers";
import { CatalogueOption } from "@/lib/mock/mockCatalogue";
import { ROUTES } from "@/lib/utils/constants";

const RISKS = ["Severe", "Moderate", "Mild", "Demo"] as const;

export default function CoverTable() {
  const [options, setOptions] = useState<CatalogueOption[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [risk, setRisk] = useState<(typeof RISKS)[number]>("Moderate");

  useEffect(() => {
    getCatalogue().then(setOptions).catch(() => setFailed(true));
  }, []);

  if (failed) return <p role="alert">Could not load the catalogue. Check your network and contract settings.</p>;
  if (!options) return <p role="status" className="text-neutral-400">Loading cover…</p>;

  return (
    <div>
      <div role="group" aria-label="Risk level" className="flex flex-wrap gap-8 border-b border-white/15">
        {RISKS.map((r) => (
          <button
            key={r} type="button" aria-pressed={r === risk} onClick={() => setRisk(r)}
            className={`-mb-px border-b pb-3 text-sm ${r === risk ? "border-white text-white" : "border-transparent text-neutral-400 hover:text-white"}`}
          >
            {r}
          </button>
        ))}
      </div>
      <ul>
        {options.filter((o) => o.riskLabel === risk).map((o) => (
          <li key={o.optionId} className="border-b border-white/15">
            <Link
              href={`${ROUTES.ENROLL}?option=${o.optionId}`}
              className="group grid grid-cols-2 items-baseline gap-2 py-6 transition-colors hover:bg-white hover:text-black sm:grid-cols-4 sm:px-4"
            >
              <span className="text-2xl font-extralight sm:text-3xl">{o.durationLabel}</span>
              <span className="text-sm">Below {o.triggerMm} mm</span>
              <span className="text-sm">{o.payoutRtt} RTT payout</span>
              <span className="text-sm sm:text-right">Select →</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
