"use client";

import { motion } from "framer-motion";
import { Reveal } from "@/components/ui/Card";
import { SectionHeading } from "./SectionHeading";
import { Icon, type IconName } from "@/components/icons/Icon";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";

const PILLARS: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "ShieldLock",
    title: "Two-factor authentication",
    body: "Add a second layer to every sign-in and sensitive action. You control when it's required.",
  },
  {
    icon: "Scale",
    title: "Ledger-verified balances",
    body: "Balances are reconciled from immutable entries, so what you see always ties back to a verifiable record.",
  },
  {
    icon: "Wallet",
    title: "Address validation",
    body: "Withdrawal addresses are format-checked per network before anything leaves your account.",
  },
  {
    icon: "Lock",
    title: "Withdrawal safeguards",
    body: "Confirmations, network selection, and fee previews protect you from costly mistakes.",
  },
];

export function Security() {
  const reduced = usePrefersReducedMotion();
  return (
    <section id="security" className="section relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          {/* left: animated shield */}
          <Reveal>
            <div className="relative mx-auto max-w-sm">
              <svg viewBox="0 0 300 320" className="w-full" role="img" aria-label="A shield representing platform security">
                <defs>
                  <linearGradient id="sec-grad" x1="0" y1="0" x2="300" y2="320" gradientUnits="userSpaceOnUse">
                    <stop stopColor="rgb(var(--c-brand-teal))" />
                    <stop offset="0.5" stopColor="rgb(var(--c-brand))" />
                    <stop offset="1" stopColor="rgb(var(--c-brand-violet))" />
                  </linearGradient>
                  <radialGradient id="sec-glow" cx="0.5" cy="0.42" r="0.55">
                    <stop offset="0%" stopColor="rgb(var(--c-brand))" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="rgb(var(--c-brand))" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="150" cy="140" r="130" fill="url(#sec-glow)" />
                {/* orbiting rings */}
                {!reduced
                  ? [110, 92].map((r, i) => (
                      <motion.circle
                        key={r}
                        cx="150"
                        cy="150"
                        r={r}
                        fill="none"
                        stroke="rgb(var(--c-line-strong))"
                        strokeOpacity="0.12"
                        strokeDasharray="3 9"
                        animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
                        transition={{ duration: 40 + i * 10, repeat: Infinity, ease: "linear" }}
                        style={{ transformOrigin: "150px 150px" }}
                      />
                    ))
                  : null}
                {/* shield */}
                <motion.path
                  d="M150 40 L232 74 V150 C232 210 196 250 150 268 C104 250 68 210 68 150 V74 Z"
                  fill="rgb(var(--c-surface))"
                  stroke="url(#sec-grad)"
                  strokeWidth="3"
                  initial={reduced ? false : { pathLength: 0, opacity: 0 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
                />
                {/* check */}
                <motion.path
                  d="M116 150 l24 24 l46 -50"
                  fill="none"
                  stroke="url(#sec-grad)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={reduced ? false : { pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: 1.1, ease: "easeOut" }}
                />
              </svg>
            </div>
          </Reveal>

          {/* right: pillars */}
          <div>
            <SectionHeading
              align="left"
              eyebrow="Security"
              title="Protection built into every flow"
              lead="Security isn't a page — it's wired through authentication, balances, and withdrawals."
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {PILLARS.map((p, i) => {
                const Glyph = Icon[p.icon];
                return (
                  <Reveal key={p.title} delay={i * 0.08}>
                    <div className="rounded-xl border border-line-strong/10 bg-surface/60 p-4">
                      <div className="mb-3 inline-grid h-10 w-10 place-items-center rounded-lg bg-brand/10 text-brand-soft">
                        <Glyph size={19} />
                      </div>
                      <h3 className="text-sm font-semibold text-ink">{p.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.body}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
