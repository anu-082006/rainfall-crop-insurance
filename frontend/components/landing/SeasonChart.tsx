"use client";

/** Illustrative 60-day season against the 120 mm trigger of catalogue option 6. */
import React, { useEffect, useRef, useState } from "react";

const DAILY = Array.from({ length: 60 }, (_, i) =>
  [3, 9, 14, 21, 22, 30, 37, 44, 51, 52, 58].includes(i) ? [6, 11, 4, 14, 3, 9, 12, 5, 10, 4, 7][[3, 9, 14, 21, 22, 30, 37, 44, 51, 52, 58].indexOf(i)] : 0,
);
const TOTAL = DAILY.reduce((a, b) => a + b, 0);
const W = 1000, H = 380, BASE = 340;
const y = (mm: number) => BASE - mm * 2;
const x = (day: number) => 10 + day * (980 / 60);

export default function SeasonChart() {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.3 });
    o.observe(el);
    return () => o.disconnect();
  }, []);

  let sum = 0;
  const path = DAILY.map((mm, i) => {
    sum += mm;
    return `L${x(i)} ${y(sum - mm)}L${x(i)} ${y(sum)}`;
  }).join("");

  return (
    <figure ref={ref} className="m-0">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <p className="text-7xl font-extralight tracking-[-0.05em] tabular-nums sm:text-9xl">{TOTAL}<span className="ml-3 text-2xl tracking-normal text-neutral-400">mm</span></p>
        <p className="text-sm text-neutral-300">Below the 120 mm trigger. The farmer can claim 120 RTT.</p>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" className="mt-8 h-auto w-full"
        aria-label={`Illustrative season: cumulative rainfall reaches ${TOTAL} millimetres over 60 days, below the 120 millimetre trigger`}>
        <line x1={0} x2={W} y1={BASE} y2={BASE} stroke="#404040" />
        {DAILY.map((mm, i) => mm > 0 && <rect key={i} x={x(i) - 2} y={BASE - mm * 4} width={4} height={mm * 4} fill="#737373" />)}
        <line x1={0} x2={W} y1={y(120)} y2={y(120)} stroke="#fff" strokeDasharray="2 6" />
        <path
          d={`M${x(0)} ${BASE}${path}L${x(60)} ${y(TOTAL)}`} fill="none" stroke="#fff" strokeWidth={2.5}
          pathLength={1} strokeDasharray={1} strokeDashoffset={seen ? 0 : 1}
          className="transition-[stroke-dashoffset] duration-[2200ms] ease-out motion-reduce:transition-none"
        />
      </svg>
      <figcaption className="mt-3 flex justify-between text-xs text-neutral-400">
        <span>Day 1</span>
        <span>Dotted line: trigger. Example data, Moderate cover.</span>
        <span>Day 60</span>
      </figcaption>
    </figure>
  );
}
