"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ROUTES } from "@/lib/utils/constants";
import RainCanvas from "./RainCanvas";
import { IsoStyles } from "./iso";
import { HeroArt } from "./IsoArt";

export default function Hero() {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);

  return (
    <section className="relative overflow-hidden">
      <IsoStyles />
      <RainCanvas paused={paused} />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_30%,#000_25%,transparent_100%)]" />
      <div className="relative mx-auto w-full max-w-6xl px-6 pb-10 pt-24 text-center sm:pt-32">
        <h1 className="text-5xl font-extralight leading-[1.05] tracking-[-0.045em] sm:text-7xl lg:text-8xl">
          When the sky<br />holds back.
        </h1>
        <p className="mx-auto mt-8 max-w-md text-base font-light leading-7 text-neutral-300">
          Crop cover settled by one number: the rain that fell. Below your trigger, you can claim.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href={ROUTES.CATALOGUE} className="bg-white px-8 py-4 text-sm font-semibold text-black hover:bg-neutral-200">View cover</Link>
          <Link href={ROUTES.DASHBOARD} className="border border-white/30 px-8 py-4 text-sm font-semibold hover:border-white">Open dashboard</Link>
        </div>
        <HeroArt paused={paused} className="mx-auto mt-12 h-auto w-full max-w-4xl" />
        <p className="mt-4 text-xs text-neutral-400">Prototype with test tokens. Not a real insurance product.</p>
      </div>
      <button type="button" onClick={() => setPaused((p) => !p)}
        className="absolute bottom-5 right-6 text-xs text-neutral-400 underline-offset-4 hover:underline">
        {paused ? "Play motion" : "Pause motion"}
      </button>
    </section>
  );
}
