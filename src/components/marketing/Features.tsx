"use client";

import { motion } from "framer-motion";
import { Reveal } from "@/components/ui/Card";
import { SectionHeading } from "./SectionHeading";
import { Icon, type IconName } from "@/components/icons/Icon";

/**
 * Platform capabilities grid. Every claim describes a *product capability*
 * (what the app does), never a factual claim about a company, regulator, or
 * performance figure — per PRD compliance rules.
 */

const FEATURES: { icon: IconName; title: string; body: string; span?: boolean }[] = [
  {
    icon: "Wallet",
    title: "Ledger-based accounting",
    body: "Every balance is derived from an immutable ledger of entries — never a stored number we can quietly change. What you see reconciles to the penny.",
    span: true,
  },
  {
    icon: "Repeat",
    title: "Instant crypto exchange",
    body: "Convert between assets with a locked quote and a visible expiry countdown. No surprise slippage after you commit.",
  },
  {
    icon: "Layers",
    title: "Diversified plans",
    body: "Choose from curated investment plans with clearly stated projected rates, durations, and fees — all illustrative, never guaranteed.",
  },
  {
    icon: "Chart",
    title: "Live portfolio insight",
    body: "Track allocation, performance, and maturity timelines with charts built from your real activity.",
  },
  {
    icon: "ShieldLock",
    title: "Security by default",
    body: "Two-factor authentication, address validation, and withdrawal safeguards are built into the core flows.",
  },
];

export function Features() {
  return (
    <section id="platform" className="section relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="The platform"
          title="One calm workspace for multi-market investing"
          lead="Meridian pairs a premium, transparent experience with the accounting discipline serious investing demands."
        />

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => {
            const Glyph = Icon[f.icon];
            return (
              <Reveal key={f.title} delay={i * 0.06} className={f.span ? "sm:col-span-2 lg:row-span-1" : ""}>
                <motion.article
                  whileHover={{ y: -4 }}
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                  className="card group h-full p-6"
                >
                  <div className="mb-4 inline-grid h-12 w-12 place-items-center rounded-xl border border-brand/20 bg-brand/5 text-brand-soft transition-colors group-hover:bg-brand/10">
                    <Glyph size={22} />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-ink">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
                </motion.article>
              </Reveal>
            );
          })}

          {/* A closing "and more" CTA tile */}
          <Reveal delay={0.3}>
            <div className="card flex h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-brand/12 via-brand-violet/8 to-transparent p-6">
              <div>
                <h3 className="font-display text-lg font-semibold text-ink">Built to be understood</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Loading, empty, and error states everywhere. Accessible by design. No dark patterns.
                </p>
              </div>
              <a
                href="/investment"
                className="focus-ring mt-5 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-brand-soft hover:text-brand"
              >
                Explore how it works
                <Icon.ArrowRight size={15} />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
