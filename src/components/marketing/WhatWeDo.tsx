"use client";

import { motion } from "framer-motion";
import { Reveal } from "@/components/ui/Card";
import { SectionHeading } from "./SectionHeading";
import { Icon, type IconName } from "@/components/icons/Icon";

/**
 * "What we do" — explains Meridian's managed model in plain terms: you deposit,
 * choose a plan, and Meridian trades a diversified set of markets on your
 * behalf, returning the amount set out in your plan.
 *
 * Compliance (PRD §3, §11): every market listed is a *capability* (what we
 * trade), returns are always framed as projected/illustrative and never
 * guaranteed, and no fabricated stats, AUM, or track record appear here.
 */

const FLOW: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "Deposit",
    title: "You deposit",
    body: "Fund your account in crypto. Every credit posts to your ledger.",
  },
  {
    icon: "Plans",
    title: "You choose a plan",
    body: "Pick a plan with a clear projected rate, duration, and fees.",
  },
  {
    icon: "Sparkles",
    title: "We trade & return",
    body: "We trade the markets on your behalf and return the amount your plan sets out.",
  },
];

const ASSET_CLASSES: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "Building",
    title: "Stocks & shares",
    body: "Positions in large, established public companies across global sectors.",
  },
  {
    icon: "Coins",
    title: "Digital assets",
    body: "Major cryptocurrencies and tokens, traded with disciplined risk limits.",
  },
  {
    icon: "Repeat",
    title: "Forex",
    body: "The major and minor currency pairs across the 24-hour FX market.",
  },
  {
    icon: "Sparkles",
    title: "Gold, silver & metals",
    body: "Precious metals held as a classic store-of-value diversifier.",
  },
  {
    icon: "Layers",
    title: "ETFs",
    body: "Exchange-traded funds for broad, low-friction market exposure.",
  },
  {
    icon: "Chart",
    title: "A diversified blend",
    body: "A managed mix across these markets, matched to the plan you choose.",
  },
];

export function WhatWeDo() {
  return (
    <section id="what-we-do" className="section relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="What we do"
          title="You deposit and choose a plan. We do the trading."
          lead="Meridian is a managed platform. Rather than trading solo, you pick a plan and our team puts your allocation to work across several markets — then returns the amount your plan sets out."
        />

        {/* Compact managed-model flow */}
        <Reveal className="mt-12">
          <div className="grid items-stretch gap-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
            {FLOW.map((step, i) => {
              const Glyph = Icon[step.icon];
              return (
                <div key={step.title} className="contents">
                  <div className="card flex h-full flex-col p-5">
                    <div className="mb-3 inline-grid h-10 w-10 place-items-center rounded-xl border border-brand/20 bg-brand/5 text-brand-soft">
                      <Glyph size={19} />
                    </div>
                    <h3 className="font-display text-base font-semibold text-ink">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.body}</p>
                  </div>
                  {i < FLOW.length - 1 ? (
                    <div className="grid place-items-center text-faint">
                      <Icon.ArrowRight size={20} className="hidden sm:block" />
                      <Icon.ChevronDown size={20} className="sm:hidden" />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </Reveal>

        {/* The markets we trade on your behalf */}
        <Reveal delay={0.1} className="mt-16">
          <div className="text-center">
            <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">
              Markets we trade on your behalf
            </h3>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted">
              Not just crypto. Your plan can span a diversified set of markets, managed as one
              portfolio.
            </p>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ASSET_CLASSES.map((asset, i) => {
            const Glyph = Icon[asset.icon];
            return (
              <Reveal key={asset.title} delay={i * 0.05}>
                <motion.article
                  whileHover={{ y: -4 }}
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                  className="card group flex h-full items-start gap-4 p-5"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line-strong/12 bg-elevated text-brand-soft transition-colors group-hover:border-brand/30 group-hover:bg-brand/5">
                    <Glyph size={22} />
                  </span>
                  <div>
                    <h4 className="font-display text-base font-semibold text-ink">{asset.title}</h4>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{asset.body}</p>
                  </div>
                </motion.article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.1}>
          <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-faint">
            Meridian trades on your behalf under the plan you select. Projected returns are
            illustrative, not guaranteed, and your capital is at risk. Availability of specific
            markets may vary by plan and jurisdiction.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
