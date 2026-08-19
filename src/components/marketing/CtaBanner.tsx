"use client";

import { motion } from "framer-motion";
import { Reveal } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/icons/Icon";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";

/**
 * Closing call-to-action. An animated aurora + orbiting spark backdrop draws
 * the eye without making any performance claim. Motion is gated on
 * prefers-reduced-motion.
 */
export function CtaBanner() {
  const reduced = usePrefersReducedMotion();

  return (
    <section className="section relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-line-strong/12 bg-elevated px-6 py-16 text-center sm:px-12 sm:py-20">
            {/* animated backdrop */}
            <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
              <div className="absolute left-1/2 top-1/2 h-[520px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-aurora opacity-40 blur-3xl" />
              <svg viewBox="0 0 800 400" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
                <defs>
                  <radialGradient id="cta-glow" cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0%" stopColor="rgb(var(--c-brand))" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="rgb(var(--c-brand))" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {!reduced
                  ? [0, 1, 2].map((i) => (
                      <motion.circle
                        key={i}
                        cx="400"
                        cy="200"
                        r={70 + i * 60}
                        fill="none"
                        stroke="rgb(var(--c-line-strong))"
                        strokeOpacity="0.1"
                        strokeDasharray="2 10"
                        animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
                        transition={{ duration: 60 + i * 20, repeat: Infinity, ease: "linear" }}
                        style={{ transformOrigin: "400px 200px" }}
                      />
                    ))
                  : null}
                <circle cx="400" cy="200" r="260" fill="url(#cta-glow)" />
              </svg>
            </div>

            <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-soft">
              <Icon.Sparkles size={13} />
              Get started
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl md:text-5xl">
              Open your account and explore the platform
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-muted">
              Create a free account to browse plans, fund in crypto, and track a portfolio built on a transparent ledger.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <ButtonLink href="/register" size="lg">
                Create free account
                <Icon.ArrowRight size={18} />
              </ButtonLink>
              <ButtonLink href="/plans" variant="outline" size="lg">
                Compare plans
              </ButtonLink>
            </div>
            <p className="mx-auto mt-6 max-w-md text-xs leading-relaxed text-faint">
              Investing involves risk, including possible loss of principal. Figures shown across the site are illustrative
              and are not guarantees of future performance.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
