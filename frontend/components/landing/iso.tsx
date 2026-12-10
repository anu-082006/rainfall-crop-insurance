"use client";

/**
 * Monochrome isometric line-art kit for the landing page.
 * Everything is drawn in screen space from 3D unit coordinates (x → right/down,
 * y → left/down, z → up), so each piece is plain SVG with no font or image dependency.
 */
import React from "react";

export const K = 34; // pixels per unit
const CX = 0.866 * K;
const CY = 0.5 * K;

export type Tone = "dark" | "light";

const TONES: Record<Tone, Record<string, string>> = {
  dark: { "--t": "#161616", "--l": "#0a0a0a", "--r": "#f2f2f2", "--s": "#f2f2f2", "--m": "#7d7d7d", "--f": "#f2f2f2", "--b": "#000" },
  light: { "--t": "#ffffff", "--l": "#ececec", "--r": "#0a0a0a", "--s": "#0a0a0a", "--m": "#9a9a9a", "--f": "#0a0a0a", "--b": "#fff" },
};

/** project a 3D point to screen px */
export const pt = (x: number, y: number, z = 0): [number, number] => [(x - y) * CX, (x + y) * CY - z * K];
const poly = (pts: [number, number][]) => pts.map((p) => p.join(",")).join(" ");

export const IsoStyles = () => (
  <style>{`
    .iso-run * { animation-play-state: running; }
    .iso-paused * { animation-play-state: paused !important; }
    @keyframes iso-belt { 0% { transform: translate(0,0); opacity: 0 } 8% { opacity: 1 } 92% { opacity: 1 } 100% { transform: translate(var(--dx), var(--dy)); opacity: 0 } }
    @keyframes iso-fall { 0% { transform: translateY(-6px); opacity: 0 } 20% { opacity: 1 } 100% { transform: translateY(var(--fall, 60px)); opacity: 0 } }
    @keyframes iso-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-7px) } }
    @keyframes iso-knob { 0%,40% { transform: translateX(0) } 55%,90% { transform: translateX(var(--kx, 1.1px)) } 100% { transform: translateX(0) } }
    @keyframes iso-dash { to { stroke-dashoffset: -24 } }
    @keyframes iso-level { 0%,100% { transform: translateY(0) } 50% { transform: translateY(var(--lv, -22px)) } }
    @keyframes iso-cursor { 0%,100% { transform: translate(0,0) } 50% { transform: translate(34px,20px) } }
    @keyframes iso-pix { 0% { transform: translateY(0); opacity: 0 } 20% { opacity: 1 } 100% { transform: translateY(-46px); opacity: 0 } }
    @keyframes iso-grow { 0%,100% { transform: scaleY(.35) } 50% { transform: scaleY(1) } }
    @keyframes iso-pulse { 0%,100% { opacity: .25 } 50% { opacity: 1 } }
    .iso-belt { animation: iso-belt var(--dur, 14s) linear infinite; }
    .iso-fall { animation: iso-fall 1.9s linear infinite; }
    .iso-bob { animation: iso-bob 5s ease-in-out infinite; }
    .iso-knob { animation: iso-knob 4.5s ease-in-out infinite; }
    .iso-dash { animation: iso-dash 1.6s linear infinite; }
    .iso-level { animation: iso-level 6s ease-in-out infinite; }
    .iso-cursor { animation: iso-cursor 4.5s ease-in-out infinite; }
    .iso-pix { animation: iso-pix 3.2s ease-in infinite; }
    .iso-grow { animation: iso-grow 4s ease-in-out infinite; transform-box: fill-box; transform-origin: bottom; }
    .iso-pulse { animation: iso-pulse 2.4s ease-in-out infinite; }
    @keyframes iso-sway { 0%,100% { transform: rotate(-4deg) } 50% { transform: rotate(4deg) } }
    @keyframes iso-spin { to { transform: rotate(360deg) } }
    @keyframes iso-wave { 0% { opacity: 0; transform: scale(.5) } 40% { opacity: 1 } 100% { opacity: 0; transform: scale(1.25) } }
    .iso-sway { animation: iso-sway 3.6s ease-in-out infinite; }
    .iso-spin { animation: iso-spin 1.8s linear infinite; }
    .iso-wave { animation: iso-wave 2.6s ease-out infinite; }
    @media (prefers-reduced-motion: reduce) { .iso-run *, .iso-run { animation: none !important; } }
  `}</style>
);

/** SVG wrapper that sets the colour tokens and the pause state */
export function Art({ tone, viewBox, className, paused, label, children }: {
  tone: Tone; viewBox: string; className?: string; paused?: boolean; label: string; children: React.ReactNode;
}) {
  return (
    <svg viewBox={viewBox} role="img" aria-label={label} className={`iso-run ${paused ? "iso-paused" : ""} ${className ?? ""}`}
      style={TONES[tone] as React.CSSProperties} strokeLinejoin="round" strokeLinecap="round">
      {children}
    </svg>
  );
}

type Variant = "paper" | "ink";
const FILL: Record<Variant, [string, string, string]> = {
  paper: ["var(--t)", "var(--l)", "var(--r)"],
  ink: ["var(--f)", "var(--f)", "var(--f)"],
};
const EDGE: Record<Variant, string> = { paper: "var(--s)", ink: "var(--b)" };

export function Box({ x, y, z = 0, w, d, h, v = "paper", sw = 1.5 }: {
  x: number; y: number; z?: number; w: number; d: number; h: number; v?: Variant; sw?: number;
}) {
  const [ft, fl, fr] = FILL[v];
  const top = poly([pt(x, y, z + h), pt(x + w, y, z + h), pt(x + w, y + d, z + h), pt(x, y + d, z + h)]);
  const left = poly([pt(x, y + d, z), pt(x + w, y + d, z), pt(x + w, y + d, z + h), pt(x, y + d, z + h)]);
  const right = poly([pt(x + w, y, z), pt(x + w, y + d, z), pt(x + w, y + d, z + h), pt(x + w, y, z + h)]);
  const st = { stroke: EDGE[v], strokeWidth: sw };
  // the dark side is the right face for paper slabs (reads like the reference's shaded edge)
  return (
    <g>
      <polygon points={left} style={{ fill: fl, ...st }} />
      <polygon points={right} style={{ fill: fr, ...st }} />
      <polygon points={top} style={{ fill: ft, ...st }} />
    </g>
  );
}

export function Cyl({ x, y, z = 0, r, h, v = "paper", sw = 1.5 }: {
  x: number; y: number; z?: number; r: number; h: number; v?: Variant; sw?: number;
}) {
  const [cx, cy] = pt(x, y, z + h);
  const rx = r * K * 1.22, ry = r * K * 0.7, hp = h * K;
  const [ft, fl] = FILL[v];
  const st = { stroke: EDGE[v], strokeWidth: sw };
  return (
    <g>
      <path d={`M${cx - rx} ${cy} L${cx - rx} ${cy + hp} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy + hp} L${cx + rx} ${cy} Z`} style={{ fill: fl, ...st }} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} style={{ fill: ft, ...st }} />
    </g>
  );
}

/** A group laid flat on the plane z, in unit coordinates (u,v) from (x,y) */
export function Flat({ x, y, z, children }: { x: number; y: number; z: number; children: React.ReactNode }) {
  const [ox, oy] = pt(x, y, z);
  return <g transform={`matrix(${CX} ${CY} ${-CX} ${CY} ${ox} ${oy})`}>{children}</g>;
}

const ns = { vectorEffect: "non-scaling-stroke" } as const;

/** Pill toggle lying on a slab top: rail + sliding knob */
export function Pill({ x, y, z, w = 2.2, h = 0.9 }: { x: number; y: number; z: number; w?: number; h?: number }) {
  return (
    <Flat x={x} y={y} z={z}>
      <rect x={0} y={0} width={w} height={h} rx={h / 2} style={{ fill: "var(--t)", stroke: "var(--s)", strokeWidth: 1.5, ...ns }} />
      <g className="iso-knob" style={{ ["--kx" as string]: `${w - h}px` }}>
        <circle cx={h / 2} cy={h / 2} r={h / 2 - 0.12} style={{ fill: "var(--f)", stroke: "var(--s)", strokeWidth: 1.2, ...ns }} />
      </g>
    </Flat>
  );
}

export function Coin({ x, y, z = 0, r = 0.45, n = 1 }: { x: number; y: number; z?: number; r?: number; n?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <Cyl key={i} x={x} y={y} z={z + i * 0.16} r={r} h={0.16} sw={1.3} />
      ))}
    </g>
  );
}

/** Falling rain streaks from a point (screen px) */
export function Rain({ x, y, n = 7, spread = 70, fall = 70 }: { x: number; y: number; n?: number; spread?: number; fall?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const px = x + ((i * 53) % spread) - spread / 2;
        const py = y + ((i * 17) % 22);
        return (
          <line key={i} className="iso-fall" x1={px} y1={py} x2={px} y2={py + 11}
            style={{ stroke: "var(--f)", strokeWidth: 1.6, animationDelay: `${(i * 0.27) % 1.9}s`, ["--fall" as string]: `${fall}px` }} />
        );
      })}
    </g>
  );
}

export function Cursor({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="iso-cursor">
        <path d="M0 0 L0 22 L6 17 L10 26 L14 24 L10 15 L18 15 Z" style={{ fill: "var(--f)", stroke: "var(--b)", strokeWidth: 1.5 }} />
      </g>
    </g>
  );
}

export function Pixels({ pts }: { pts: [number, number][] }) {
  return (
    <g>
      {pts.map(([x, y], i) => (
        <rect key={i} className="iso-pix" x={x} y={y} width={i % 2 ? 6 : 9} height={i % 2 ? 6 : 9}
          style={{ fill: "var(--f)", animationDelay: `${i * 0.7}s` }} />
      ))}
    </g>
  );
}

export function Dashed({ d, delay = 0 }: { d: string; delay?: number }) {
  return <path d={d} className="iso-dash" fill="none" style={{ stroke: "var(--m)", strokeWidth: 1.5, strokeDasharray: "5 7", animationDelay: `${delay}s` }} />;
}

export function Label({ x, y, children, anchor = "start" }: { x: number; y: number; children: React.ReactNode; anchor?: "start" | "end" | "middle" }) {
  return <text x={x} y={y} textAnchor={anchor} style={{ fill: "var(--m)", fontSize: 11, letterSpacing: "0.14em", fontFamily: "ui-monospace, Menlo, monospace" }}>{children}</text>;
}
