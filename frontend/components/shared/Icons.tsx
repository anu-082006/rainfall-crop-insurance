/**
 * Small monochrome line icons (currentColor) used beside headings and states.
 * Each one depicts what the label says: policy, enrol, AI advice, profile, ledger, payout, rain, wallet...
 */
import React from "react";

type P = { className?: string };
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};
const mk = (children: React.ReactNode, d = "h-5 w-5") =>
  function Icon({ className = d }: P) {
    return <svg className={className} {...base}>{children}</svg>;
  };

/** Policy: a contract sheet with a seal */
export const IconPolicy = mk(<>
  <path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /><path d="M9 11h6M9 14h4" />
  <circle cx="15" cy="17.5" r="1.7" fill="currentColor" stroke="none" />
</>);

/** Enrol: a contract being signed off */
export const IconEnroll = mk(<>
  <path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /><path d="M9 14l2 2 4-4.5" /><path d="M9 19h6" />
</>);

/** AI advice: a chip with a spark */
export const IconAI = mk(<>
  <rect x="7" y="7" width="10" height="10" rx="2" />
  <path d="M9.5 4v3M14.5 4v3M9.5 17v3M14.5 17v3M4 9.5h3M4 14.5h3M17 9.5h3M17 14.5h3" />
  <path d="M12 9.6l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z" fill="currentColor" stroke="none" />
</>);

/** AI recommended: sparkle */
export const IconSpark = mk(<>
  <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
  <path d="M19 16v4M17 18h4" />
</>);

/** Farm profile: a plot with a seedling */
export const IconFarm = mk(<>
  <path d="M12 10l9 4.5-9 4.5-9-4.5z" /><path d="M3 14.5V17l9 4.5 9-4.5v-2.5" /><path d="M12 19v2.5" />
  <path d="M12 14V7.5" /><path d="M12 10c-2.6 0-3.6-1.2-3.6-3.2 2.6 0 3.6 1.2 3.6 3.2z" />
</>);

/** Catalogue: a grid of options */
export const IconCatalogue = mk(<>
  <rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="7" rx="1" fill="currentColor" />
  <rect x="4" y="13" width="7" height="7" rx="1" /><rect x="13" y="13" width="7" height="7" rx="1" />
</>);

/** Ledger / history: stacked plates */
export const IconLedger = mk(<>
  <path d="M12 3l8 4-8 4-8-4z" /><path d="M4 11l8 4 8-4" /><path d="M4 15l8 4 8-4" />
</>);

/** Wallet */
export const IconWallet = mk(<>
  <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3" /><rect x="3" y="8" width="18" height="12" rx="2" />
  <circle cx="16.5" cy="14" r="1.2" fill="currentColor" stroke="none" />
</>);

/** Payout: coin stack */
export const IconPayout = mk(<>
  <ellipse cx="12" cy="6.5" rx="6" ry="2.5" />
  <path d="M6 6.5v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4" />
  <path d="M6 10.5v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4" />
  <path d="M6 14.5v3c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-3" />
</>);

/** Rain cloud */
export const IconRain = mk(<>
  <path d="M7 15a4 4 0 0 1-.5-7.9 5.5 5.5 0 0 1 10.6 1.4A3.3 3.3 0 0 1 17 15z" />
  <path d="M8 18l-1 2M12 18l-1 2M16 18l-1 2" />
</>);

/** Protected: shield with a tick */
export const IconShield = mk(<>
  <path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" />
</>);

/** Pending: clock */
export const IconClock = mk(<><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></>);

/** Nothing here yet: open empty box */
export const IconEmpty = mk(<>
  <path d="M3 8l9-4 9 4-9 4z" /><path d="M3 8v8l9 4 9-4V8" /><path d="M12 12v8" />
  <path d="M7.5 6l9 4" strokeDasharray="1.5 2.5" />
</>);

/** Not found: a sheet with a question mark */
export const IconNotFound = mk(<>
  <path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" />
  <path d="M10.2 12a1.9 1.9 0 1 1 2.8 1.7c-.7.4-1 .8-1 1.5" /><circle cx="12" cy="18" r=".6" fill="currentColor" />
</>);
