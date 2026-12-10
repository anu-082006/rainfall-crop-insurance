import React from "react";

/**
 * AgriShield brand.
 *  - LogoMark: a shield that is also a rain gauge. Water fills it from below,
 *    a dashed line marks the claim trigger, and a seedling grows above it.
 *  - Wordmark: lowercase letters drawn as outlines (no font file needed). The dots on
 *    the two i's are a leaf and a raindrop. Text colour follows currentColor.
 */

const SHIELD = "M24 3.5 41.5 9.2V23c0 10.2-7.4 17.2-17.5 21.5C13.9 40.2 6.5 33.2 6.5 23V9.2z";

export function LogoMark({ className = "h-9 w-9", title }: { className?: string; title?: string }) {
  return (
    <svg
      className={`[--logo-paper:#fff] dark:[--logo-paper:#000] ${className}`}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <clipPath id="as-shield"><path d={SHIELD} /></clipPath>
      </defs>
      <path d={SHIELD} fill="currentColor" />
      <g clipPath="url(#as-shield)">
        <path d="M4 31.5q5-3 10 0t10 0 10 0 10 0V48H4z" style={{ fill: "var(--logo-paper)", opacity: 0.35 }} />
        <path d="M4 35.5q5-3 10 0t10 0 10 0 10 0V48H4z" style={{ fill: "var(--logo-paper)", opacity: 0.6 }} />
      </g>
      <path d="M11 21.5h26" style={{ stroke: "var(--logo-paper)" }} strokeWidth="2.4" strokeLinecap="round" strokeDasharray="3.4 3.4" />
      <path d="M24 32V16.5" style={{ stroke: "var(--logo-paper)" }} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M24 24.5c-5.6.4-8.6-2.6-8.8-7.6 5.4-.4 8.5 2.4 8.8 7.6z" style={{ fill: "var(--logo-paper)" }} />
      <path d="M24 19.5c5.2.2 8.2-2.6 8.4-7.2-5-.3-8.2 2.3-8.4 7.2z" style={{ fill: "var(--logo-paper)" }} />
      <path d="M13.5 12.6c1.4 1.9 2.3 3 2.3 4.1a2.3 2.3 0 0 1-4.6 0c0-1.1.9-2.2 2.3-4.1z" style={{ fill: "var(--logo-paper)" }} />
          </svg>
  );
}

export function Wordmark({ className = "text-[22px]", title = "AgriShield" }: { className?: string; title?: string }) {
  return (
    <span
      className={`inline-flex items-baseline font-semibold lowercase tracking-[-0.03em] leading-none select-none ${className}`}
      aria-label={title}
    >
      <span>agr</span>
      <span className="relative inline-block">
        <span>&#x0131;</span>
        {/* Small leaf replacing the dot of the first 'i' */}
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          fill="currentColor"
          className="pointer-events-none absolute -top-[0.14em] left-1/2 h-[0.42em] w-[0.42em] -translate-x-[35%]"
        >
          <path d="M1.5 10.5C1.2 5.4 4.2 1.8 10.5 1.2C10.8 6.3 7.8 9.9 1.5 10.5Z" />
        </svg>
      </span>
      <span>sh</span>
      <span className="relative inline-block">
        <span>&#x0131;</span>
        {/* Small raindrop replacing the dot of the second 'i' */}
        <svg
          aria-hidden="true"
          viewBox="0 0 10 12"
          fill="currentColor"
          className="pointer-events-none absolute -top-[0.15em] left-1/2 h-[0.38em] w-[0.32em] -translate-x-1/2"
        >
          <path d="M5 0.5C6.2 3.1 8.6 5.4 8.6 7.8A3.6 3.6 0 0 1 1.4 7.8C1.4 5.4 3.8 3.1 5 0.5Z" />
        </svg>
      </span>
      <span>eld</span>
    </span>
  );
}

/** Mark + wordmark lock-up for the navbar and footer. */
export function Logo({ className = "", markClass = "h-8 w-8", wordClass = "text-[21px]" }: { className?: string; markClass?: string; wordClass?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className={markClass} />
      <Wordmark className={wordClass} />
    </span>
  );
}
