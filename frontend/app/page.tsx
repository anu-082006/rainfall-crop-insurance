/**
 * app/page.tsx – Public landing page (/). The farmer dashboard lives at /dashboard.
 */
import React from "react";
import Link from "next/link";
import { ROUTES } from "@/lib/utils/constants";
import Hero from "@/components/landing/Hero";
import SeasonChart from "@/components/landing/SeasonChart";
import CoverTable from "@/components/landing/CoverTable";
import { IsoStyles } from "@/components/landing/iso";
import { FarmArt, AdvisorArt, TriggerArt, OracleArt, PayoutArt, LedgerArt, CtaArt } from "@/components/landing/IsoArt";
import ScrollReveal from "@/components/shared/ScrollReveal";

const FEATURES = [
  { Art: FarmArt, n: "01", t: "Farm profile", d: "Save district, crop and area once. Stored in your browser, not on-chain.", href: ROUTES.PROFILE },
  { Art: AdvisorArt, n: "02", t: "AI advisor", d: "A Random Forest model suggests an option. Advice only: it cannot change terms or approve claims.", href: ROUTES.PROFILE },
  { Art: TriggerArt, n: "03", t: "Fixed catalogue", d: "Thirteen options with fixed rainfall triggers and payouts. Nothing is negotiated.", href: ROUTES.CATALOGUE },
  { Art: OracleArt, n: "04", t: "Rainfall report", d: "A Chainlink CRE workflow totals Open-Meteo rainfall and reports it on-chain.", href: ROUTES.DASHBOARD },
  { Art: PayoutArt, n: "05", t: "Claim", d: "Below the trigger, you claim and the contract transfers the payout in test tokens.", href: ROUTES.DASHBOARD },
  { Art: LedgerArt, n: "06", t: "History", d: "Every policy and its status, from Scheduled to Claimed, in one ledger.", href: ROUTES.HISTORY },
];

const wrap = "mx-auto max-w-6xl px-6 py-24 sm:py-32";
const h2 = "text-3xl font-extralight tracking-[-0.03em] sm:text-5xl";

export default function LandingPage() {
  return (
    <div className="bg-black text-white">
      <Hero />

      <section className="border-t border-white/15">
        <div className={wrap}>
          <ScrollReveal>
            <h2 className={`${h2} max-w-2xl`}>No inspector. No estimate of loss. One measurement.</h2>
            <div className="mt-20"><SeasonChart /></div>
          </ScrollReveal>
        </div>
      </section>

      <section id="how" className="scroll-mt-20 bg-white text-black">
        <IsoStyles />
        <div className={wrap}>
          <ScrollReveal>
            <h2 className={h2}>How a policy settles</h2>
          </ScrollReveal>
          <ScrollReveal delayMs={120}>
            <ol className="mt-16 grid gap-px border border-black bg-black sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ Art, n, t, d, href }) => (
                <li key={n} className="bg-white">
                  <Link href={href} className="group block p-6 hover:bg-neutral-50">
                    <Art tone="light" className="h-auto w-full" />
                    <p className="mt-4 text-xs text-neutral-500">{n}</p>
                    <h3 className="mt-2 text-2xl font-extralight">{t}</h3>
                    <p className="mt-2 text-sm leading-6 text-neutral-600">{d}</p>
                  </Link>
                </li>
              ))}
            </ol>
          </ScrollReveal>
        </div>
      </section>

      <section>
        <div className={wrap}>
          <ScrollReveal>
            <h2 className={`${h2} mb-14`}>Thirteen options, fixed terms</h2>
            <CoverTable />
            <p className="mt-10 max-w-xl text-sm leading-6 text-neutral-400">
              Unsure which to choose? <Link href={ROUTES.PROFILE} className="text-white underline underline-offset-4">Add your farm profile</Link> and
              the AI advisor suggests one. It is advice only.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <section className="px-6 pb-24">
        <ScrollReveal>
          <div className="mx-auto grid max-w-6xl items-center gap-8 border border-white/30 p-8 sm:p-14 md:grid-cols-2">
            <div>
              <h2 className={h2}>Cover your next season.</h2>
              <p className="mt-6 max-w-sm text-sm leading-6 text-neutral-300">Connect a wallet, pick an option, and let the rain decide.</p>
              <Link href={ROUTES.ENROLL} className="mt-8 inline-block bg-white px-8 py-4 text-sm font-semibold text-black hover:bg-neutral-200">Enrol</Link>
            </div>
            <CtaArt className="h-auto w-full" />
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
