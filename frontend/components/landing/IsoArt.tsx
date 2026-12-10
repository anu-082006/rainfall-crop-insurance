"use client";

/**
 * Black-and-white isometric illustrations about rainfall crop cover:
 * clouds and rain, crop rows, a rain gauge, a weather station, drought, a contract and a payout.
 * Drawing kit lives in iso.tsx.
 */
import React from "react";
import { Art, Box, Coin, Dashed, Flat, Label, Rain, Tone, K, pt } from "./iso";

type P = { tone?: Tone; paused?: boolean; className?: string };
const ink = { stroke: "var(--s)", strokeWidth: 1.5 } as const;
const ns = { vectorEffect: "non-scaling-stroke" } as const;

/* ───────────── objects ───────────── */

/** Puffy cloud centred on (x,y) in screen px */
function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const C: [number, number, number][] = [[-26, -2, 15], [-8, -13, 19], [14, -9, 16], [30, 0, 12]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g style={{ ...ink, fill: "var(--t)", strokeWidth: 1.5 / s }}>
        {C.map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} />)}
        <rect x={-38} y={-2} width={80} height={14} rx={7} />
      </g>
      <g style={{ fill: "var(--t)" }}>
        {C.map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r - 0.9} />)}
        <rect x={-36.5} y={-3} width={77} height={14.2} rx={6.5} />
      </g>
    </g>
  );
}

/** Crop seedling standing at 3D point; `wilt` bends and shortens it */
function Crop({ x, y, z = 0, h = 20, i = 0, wilt = false }: { x: number; y: number; z?: number; h?: number; i?: number; wilt?: boolean }) {
  const [px, py] = pt(x, y, z);
  const hh = wilt ? h * 0.62 : h;
  const leaves = [0.38, 0.62, 0.84];
  return (
    <g transform={`translate(${px} ${py})`}>
      <g className={wilt ? undefined : "iso-sway"} style={{ animationDelay: `${(i * 0.43) % 2.4}s` }}>
        <g transform={wilt ? "rotate(62)" : undefined} style={wilt ? { opacity: 0.55 } : undefined}>
          <line x1={0} y1={0} x2={0} y2={-hh} style={{ ...ink, strokeWidth: 1.4 }} />
          {leaves.map((t, k) => {
            const cx = (k % 2 ? 4 : -4), cy = -hh * t;
            return <ellipse key={k} cx={cx} cy={cy} rx={4} ry={1.8} transform={`rotate(${k % 2 ? -32 : 32} ${cx} ${cy})`} style={{ fill: "var(--f)" }} />;
          })}
          <ellipse cx={0} cy={-hh - 3} rx={2} ry={5} style={{ fill: "var(--f)" }} />
        </g>
      </g>
    </g>
  );
}

/** Field plot: soil slab, furrows and crop rows. `wiltFrom` makes columns from that index drought-struck */
function Field({ x, y, w, d, rows, cols, wiltFrom = 99, h = 20, v = "paper" }: {
  x: number; y: number; w: number; d: number; rows: number; cols: number; wiltFrom?: number; h?: number; v?: "paper" | "ink";
}) {
  const items: { cx: number; cy: number; c: number; i: number }[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) items.push({ cx: x + ((c + 0.5) * w) / cols, cy: y + ((r + 0.5) * d) / rows, c, i: r * cols + c });
  items.sort((a, b) => a.cx + a.cy - (b.cx + b.cy));
  return (
    <g>
      <Box x={x} y={y} z={0} w={w} d={d} h={0.45} v={v} />
      <Flat x={x} y={y} z={0.45}>
        {Array.from({ length: rows }, (_, r) => (
          <line key={r} x1={0.2} x2={w - 0.2} y1={((r + 0.5) * d) / rows} y2={((r + 0.5) * d) / rows} style={{ stroke: "var(--m)", strokeWidth: 1, strokeDasharray: "3 4", ...ns }} />
        ))}
      </Flat>
      {items.map((o) => <Crop key={o.i} x={o.cx} y={o.cy} z={0.45} h={h} i={o.i} wilt={o.c >= wiltFrom} />)}
    </g>
  );
}

/** Sun with rotating rays */
function Sun({ x, y, r = 20 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="iso-spin" style={{ animationDuration: "24s" }}>
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1={r + 7} y1={0} x2={r + (i % 2 ? 13 : 18)} y2={0} transform={`rotate(${i * 30})`} style={{ ...ink, strokeWidth: 1.6 }} />
        ))}
      </g>
      <circle r={r} style={{ fill: "var(--f)", stroke: "var(--b)", strokeWidth: 1.5 }} />
    </g>
  );
}

/** Rain gauge: funnel, glass tube, ticks, water that fills. Optional dashed trigger level (0-1 of tube) */
function Gauge({ x, y, h = 120, level = 0.55, trigger }: { x: number; y: number; h?: number; level?: number; trigger?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-12} y={-h} width={24} height={h} rx={5} style={{ ...ink, fill: "var(--t)" }} />
      <g className="iso-grow" style={{ animationDuration: "6s" }}>
        <rect x={-10} y={-h * level - 2} width={20} height={h * level} rx={3} style={{ fill: "var(--f)", opacity: 0.9 }} />
      </g>
      {Array.from({ length: 7 }, (_, i) => (
        <line key={i} x1={12} x2={i % 2 ? 17 : 21} y1={-(h / 6) * i} y2={-(h / 6) * i} style={{ ...ink, strokeWidth: 1.2 }} />
      ))}
      <path d={`M-30 ${-h - 22} L30 ${-h - 22} L12 ${-h} L-12 ${-h} Z`} style={{ ...ink, fill: "var(--t)" }} />
      <ellipse cx={0} cy={-h - 22} rx={30} ry={6} style={{ ...ink, fill: "var(--t)" }} />
      <rect x={-18} y={-2} width={36} height={6} rx={3} style={{ ...ink, fill: "var(--f)" }} />
      {trigger !== undefined && <path d={`M-40 ${-h * trigger} L52 ${-h * trigger}`} fill="none" className="iso-dash" style={{ stroke: "var(--f)", strokeWidth: 1.5, strokeDasharray: "5 5" }} />}
    </g>
  );
}

/** Weather station mast: spinning anemometer and pulsing signal arcs */
function Station({ x, y, h = 90 }: { x: number; y: number; h?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1={0} y1={0} x2={0} y2={-h} style={{ ...ink, strokeWidth: 2 }} />
      <rect x={-9} y={-5} width={18} height={6} rx={3} style={{ ...ink, fill: "var(--f)" }} />
      <g transform={`translate(0 ${-h})`}>
        <g className="iso-spin">
          {[0, 120, 240].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <line x1={0} y1={0} x2={13} y2={0} style={ink} />
              <circle cx={15} cy={0} r={4} style={{ ...ink, fill: "var(--t)" }} />
            </g>
          ))}
        </g>
        <circle r={2.5} style={{ fill: "var(--f)" }} />
        {[0, 0.8, 1.6].map((dl) => (
          <path key={dl} d="M26 -14 A30 30 0 0 1 26 14" fill="none" className="iso-wave" style={{ ...ink, strokeWidth: 1.4, animationDelay: `${dl}s`, transformOrigin: "0 0" }} />
        ))}
      </g>
    </g>
  );
}

/** Map pin (location of the farm) */
function Pin({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="iso-bob">
        <path d="M0 0 C-9 -12 -13 -18 -13 -26 a13 13 0 1 1 26 0 c0 8 -4 14 -13 26 Z" style={{ fill: "var(--f)", stroke: "var(--b)", strokeWidth: 1.5 }} />
        <circle cy={-26} r={5} style={{ fill: "var(--b)" }} />
      </g>
    </g>
  );
}

/** Signpost with two arrow boards: "advice" */
function Signpost({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1={0} y1={0} x2={0} y2={-86} style={{ ...ink, strokeWidth: 2 }} />
      <g className="iso-bob" style={{ animationDuration: "4.5s" }}>
        <path d="M0 -84 H38 L47 -75 L38 -66 H0 Z" style={{ fill: "var(--f)", stroke: "var(--b)", strokeWidth: 1.4 }} />
        <path d="M0 -60 H-34 L-43 -51 L-34 -42 H0 Z" style={{ ...ink, fill: "var(--t)" }} />
      </g>
    </g>
  );
}

/** Paper contract floating at a 3D point, with a seal */
function Contract({ x, y, z, w = 2.4, d = 2 }: { x: number; y: number; z: number; w?: number; d?: number }) {
  return (
    <g className="iso-bob" style={{ animationDuration: "5s" }}>
      <Box x={x} y={y} z={z} w={w} d={d} h={0.14} />
      <Flat x={x} y={y} z={z + 0.14}>
        {[0.4, 0.75, 1.1].map((v, i) => <line key={v} x1={0.3} x2={i === 2 ? w * 0.5 : w - 0.3} y1={v} y2={v} style={{ stroke: "var(--s)", strokeWidth: 1.4, ...ns }} />)}
        <circle cx={w - 0.65} cy={d - 0.5} r={0.3} style={{ fill: "var(--f)", ...ns }} />
      </Flat>
    </g>
  );
}

/* ───────────── Hero: one field, two skies ───────────── */
export function HeroArt({ tone = "dark", paused, className }: P) {
  const [cx0, cy0] = pt(3, 3.5, 5.2);
  const [sx, sy] = pt(9.2, 3.5, 5.4);
  const [gx, gy] = pt(1.2, 7.7, 0);
  const [stx, sty] = pt(11.4, 0.5, 0.45);
  const [px, py] = pt(14.8, 3.5, 0.5);
  return (
    <Art tone={tone} paused={paused} className={className} viewBox="0 0 760 620" label="One field split by a rainfall trigger: rain on the left keeps the crop healthy, drought on the right wilts it and the policy pays out">
      <g transform="translate(300 195)">
        <Field x={0} y={0} w={12} d={7} rows={5} cols={9} wiltFrom={5} h={22} />
        {/* trigger line across the field */}
        <Dashed d={`M${pt(6, -0.4, 0.45).join(" ")} L${pt(6, 7.4, 0.45).join(" ")}`} />
        <Station x={stx} y={sty} h={86} />

        {/* rain side */}
        <g className="iso-bob" style={{ animationDuration: "6s" }}><Cloud x={cx0} y={cy0 - 10} s={1.7} /></g>
        <Rain x={cx0 + 4} y={cy0 + 20} n={30} spread={230} fall={130} />
        <Gauge x={gx} y={gy} h={104} level={0.6} />

        {/* dry side */}
        <Sun x={sx} y={sy} r={22} />

        {/* payout */}
        <Box x={13.2} y={1.9} z={0} w={3.2} d={3.2} h={0.5} v="ink" />
        <Coin x={14} y={2.8} z={0.5} n={5} />
        <Coin x={15.1} y={3.7} z={0.5} n={3} />
        {[0, 1, 2].map((i) => (
          <g key={i} className="iso-fall" style={{ ["--fall" as string]: "64px", animationDelay: `${i * 0.7}s`, animationDuration: "2.1s" }}>
            <Coin x={13.9 + i * 0.5} y={2.6 + i * 0.4} z={3.3 + i * 0.35} />
          </g>
        ))}
        <Dashed d={`M${pt(12, 3.5, 0.45).join(" ")} L${pt(13.2, 3.5, 0.45).join(" ")}`} />

        <Label x={gx} y={gy + 30} anchor="middle">RAINFALL</Label>
        <Label x={pt(6, 7.6, 0)[0]} y={pt(6, 7.6, 0)[1] + 28} anchor="middle">TRIGGER</Label>
        <Label x={px} y={py + 98} anchor="middle">PAYOUT</Label>
      </g>
    </Art>
  );
}

/* ───────────── Feature arts (viewBox 360 × 260) ───────────── */
const VB = "0 0 360 260";

/** Farm profile: plot with crop rows, pinned to a location */
export function FarmArt({ tone = "light", paused, className }: P) {
  return (
    <Art tone={tone} paused={paused} className={className} viewBox={VB} label="A crop plot with a location pin">
      <g transform="translate(180 150)">
        <Field x={-2.2} y={-2.2} w={4.4} d={4.4} rows={4} cols={4} h={20} />
        <Pin x={pt(0, 0, 2.4)[0]} y={pt(0, 0, 2.4)[1] - 12} />
      </g>
    </Art>
  );
}

/** AI advisor: a chip that only suggests (advice card floats above it) */
export function AdvisorArt({ tone = "light", paused, className }: P) {
  return (
    <Art tone={tone} paused={paused} className={className} viewBox={VB} label="An AI chip sending a suggestion card; advice only">
      <g transform="translate(180 146)">
        <Box x={-2.4} y={-1.8} w={4.8} d={3.6} h={0.3} />
        {[-0.9, -0.3, 0.3, 0.9].map((v) => (
          <Flat key={v} x={-1.7} y={v - 0.1} z={0.3}>
            <line x1={-0.7} x2={3.4} y1={0.1} y2={0.1} style={{ stroke: "var(--s)", strokeWidth: 1.2, ...ns }} />
          </Flat>
        ))}
        <Box x={-1.1} y={-1} z={0.3} w={2.2} d={2} h={0.5} v="ink" />
        <Flat x={-1.1} y={-1} z={0.8}>
          <path transform="translate(1.1 1)" d="M0 -.62 L.17 -.17 L.62 0 L.17 .17 L0 .62 L-.17 .17 L-.62 0 L-.17 -.17Z" style={{ fill: "var(--b)", ...ns }} />
        </Flat>
        <Dashed d={`M${pt(0, 0, 0.9).join(" ")} L${pt(0, 0, 2.6).join(" ")}`} />
        <g className="iso-bob" style={{ animationDuration: "4.5s" }}>
          <Contract x={-1.2} y={-1} z={2.6} w={2.4} d={2} />
        </g>
        <Label x={0} y={pt(0, 1.8, 0)[1] + 50} anchor="middle">ADVICE ONLY</Label>
      </g>
    </Art>
  );
}

/** Catalogue: gauge with a dashed rainfall trigger, drought sun */
export function TriggerArt({ tone = "light", paused, className }: P) {
  return (
    <Art tone={tone} paused={paused} className={className} viewBox={VB} label="A rain gauge with a dashed trigger line; the cloud has not filled it past the line">
      <g transform="translate(170 192)">
        <Box x={-1.8} y={-1.8} w={3.6} d={3.6} h={0.35} />
        <Gauge x={0} y={-2} h={118} level={0.55} trigger={0.78} />
        <Cloud x={-82} y={-150} s={0.85} />
        <Rain x={-80} y={-134} n={5} spread={50} fall={90} />
        <Sun x={92} y={-168} r={14} />
        <Label x={58} y={-100}>120 MM</Label>
      </g>
    </Art>
  );
}

/** Oracle report: station reads the sky and beams the number up to a report */
export function OracleArt({ tone = "light", paused, className }: P) {
  return (
    <Art tone={tone} paused={paused} className={className} viewBox={VB} label="A weather station under a rain cloud sending a reading to a report">
      <g transform="translate(160 186)">
        <Box x={-1.8} y={-1.8} w={3.6} d={3.6} h={0.35} />
        <Station x={0} y={-11} h={104} />
        <Cloud x={-52} y={-150} s={0.9} />
        <Rain x={-52} y={-134} n={6} spread={60} fall={112} />
        <Dashed d="M38 -122 L108 -150" />
        <g transform="translate(88 -128)">
          <Contract x={0} y={0} z={0} w={2} d={1.7} />
        </g>
      </g>
    </Art>
  );
}

/** Claim + payout: wilted plot, contract, coins dropping onto the payout slab */
export function PayoutArt({ tone = "light", paused, className }: P) {
  return (
    <Art tone={tone} paused={paused} className={className} viewBox={VB} label="A drought-struck plot, a contract and coins dropping onto a payout slab">
      <g transform="translate(184 166)">
        <Field x={-4.2} y={-1.4} w={3} d={2.8} rows={3} cols={3} wiltFrom={0} h={20} />
        <Box x={0.2} y={-1.4} w={3} d={2.8} h={0.5} v="ink" />
        <Coin x={0.9} y={-0.4} z={0.5} n={5} />
        <Coin x={1.9} y={0.4} z={0.5} n={3} />
        {[0, 1, 2].map((i) => (
          <g key={i} className="iso-fall" style={{ ["--fall" as string]: "56px", animationDelay: `${i * 0.7}s`, animationDuration: "2.1s" }}>
            <Coin x={1 + i * 0.5} y={-0.3 + i * 0.3} z={3.1 + i * 0.3} />
          </g>
        ))}
        <g transform={`translate(${pt(-1.4, -1.4, 3)[0]} ${pt(-1.4, -1.4, 3)[1]})`}>
          <Contract x={0} y={0} z={0} w={2.2} d={1.8} />
        </g>
      </g>
    </Art>
  );
}

/** History / ledger: a stack of policy sheets chained together, one stamped */
export function LedgerArt({ tone = "light", paused, className }: P) {
  return (
    <Art tone={tone} paused={paused} className={className} viewBox={VB} label="A stack of policy sheets chained together, one stamped as paid">
      <g transform="translate(180 150)">
        {[0, 1, 2, 3].map((i) => {
          const z = i * 0.95;
          return (
            <g key={i}>
              {i > 0 && (
                <>
                  <Dashed d={`M${pt(-1.8, 1.8, z - 0.8).join(" ")} L${pt(-1.8, 1.8, z).join(" ")}`} delay={i * 0.2} />
                  <Dashed d={`M${pt(1.8, 1.8, z - 0.8).join(" ")} L${pt(1.8, 1.8, z).join(" ")}`} delay={i * 0.2} />
                </>
              )}
              <Box x={-1.8} y={-1.8} z={z} w={3.6} d={3.6} h={0.16} v={i === 1 ? "ink" : "paper"} />
              <Flat x={-1.8} y={-1.8} z={z + 0.16}>
                {[0.7, 1.2, 1.7].map((v, k) => <line key={v} x1={0.5} x2={k === 2 ? 1.6 : 2.6} y1={v} y2={v} style={{ stroke: i === 1 ? "var(--b)" : "var(--s)", strokeWidth: 1.3, ...ns }} />)}
                <circle cx={2.8} cy={2.8} r={0.38} style={{ fill: i === 1 ? "var(--b)" : "var(--f)", ...ns }} />
              </Flat>
            </g>
          );
        })}
      </g>
    </Art>
  );
}

/** Policy: a contract protected by a shield, rain bouncing off */
export function PolicyArt({ tone = "light", paused, className }: P) {
  return (
    <Art tone={tone} paused={paused} className={className} viewBox={VB} label="A policy contract under a shield with rain falling on it">
      <g transform="translate(180 170)">
        <Box x={-2.2} y={-2.2} w={4.4} d={4.4} h={0.3} />
        <Contract x={-1.5} y={-1.5} z={0.3} w={3} d={3} />
        <g className="iso-bob" style={{ animationDuration: "4.5s" }}>
          <g transform="translate(-26 -150) scale(1.1)">
            <path d="M24 3.5 41.5 9.2V23c0 10.2-7.4 17.2-17.5 21.5C13.9 40.2 6.5 33.2 6.5 23V9.2z" style={{ fill: "var(--f)", stroke: "var(--b)", strokeWidth: 1.5 }} />
            <path d="M15 23l6 6 12-13" fill="none" style={{ stroke: "var(--b)", strokeWidth: 3.4 }} />
          </g>
        </g>
        <Cloud x={-92} y={-122} s={0.8} />
        <Cloud x={96} y={-132} s={0.7} />
        <Rain x={-92} y={-106} n={4} spread={40} fall={70} />
        <Rain x={96} y={-116} n={4} spread={40} fall={70} />
      </g>
    </Art>
  );
}

/** Catalogue: a grid of fixed options, one picked */
export function CatalogueArt({ tone = "light", paused, className }: P) {
  const tiles: [number, number][] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) tiles.push([c, r]);
  tiles.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
  return (
    <Art tone={tone} paused={paused} className={className} viewBox={VB} label="A grid of fixed policy options with one selected">
      <g transform="translate(180 128)">
        <Box x={-2.6} y={-2} w={5.2} d={4} h={0.3} />
        {tiles.map(([c, r]) => {
          const pick = c === 2 && r === 1;
          return (
            <g key={`${c}${r}`} className={pick ? "iso-bob" : undefined} style={pick ? { animationDuration: "3s" } : undefined}>
              <Box x={-2.3 + c * 1.25} y={-1.7 + r * 1.25} z={0.3} w={1} d={1} h={pick ? 0.5 : 0.2} v={pick ? "ink" : "paper"} sw={1.3} />
            </g>
          );
        })}
        <Label x={0} y={pt(0, 2, 0)[1] + 30} anchor="middle">13 OPTIONS</Label>
      </g>
    </Art>
  );
}

/* ───────────── CTA scene (dark card) ───────────── */
export function CtaArt({ tone = "dark", paused, className }: P) {
  return (
    <Art tone={tone} paused={paused} className={className} viewBox="0 0 420 300" label="Rain falling on a protected crop plot, with a coin stack beside it">
      <g transform="translate(200 190)">
        <Field x={-3} y={-2.4} w={5} d={4.8} rows={4} cols={4} h={22} />
        <Box x={2.6} y={-1} w={2.2} d={2.2} h={0.45} v="ink" />
        <Coin x={3.3} y={-0.2} z={0.45} n={4} r={0.4} />
        <g className="iso-bob" style={{ animationDuration: "6s" }}><Cloud x={-20} y={-122} s={1.25} /></g>
        <Rain x={-16} y={-100} n={10} spread={110} fall={96} />
      </g>
    </Art>
  );
}
