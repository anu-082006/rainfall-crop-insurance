"use client";

import React, { useEffect, useRef } from "react";

/** Fine rain on a canvas, behind the hero. Static when paused. */
export default function RainCanvas({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let w = 0, h = 0, frame = 0;
    const drops = Array.from({ length: 170 }, (_, i) => ({
      x: ((i * 0.61803) % 1), y: ((i * 0.75487) % 1), z: 0.3 + ((i * 0.56984) % 1) * 0.7,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const d of drops) {
        const len = 18 + d.z * 54;
        const y = d.y * (h + len) - len;
        const g = ctx.createLinearGradient(0, y, 0, y + len);
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(1, `rgba(255,255,255,${0.08 + d.z * 0.32})`);
        ctx.fillStyle = g;
        ctx.fillRect(d.x * w, y, d.z > 0.75 ? 1.5 : 1, len);
        if (!paused) d.y = (d.y + 0.0016 + d.z * 0.0036) % 1;
      }
      if (!paused) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      cancelAnimationFrame(frame);
      draw();
    };
    resize();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [paused]);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />;
}
