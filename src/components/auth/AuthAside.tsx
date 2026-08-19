"use client";

import { motion } from "framer-motion";
import { Icon, type IconName } from "@/components/icons/Icon";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";

const HIGHLIGHTS: { icon: IconName; title: string; body: string }[] = [
  { icon: "Scale", title: "Ledger-verified balances", body: "Every figure reconciles to an immutable record." },
  { icon: "ShieldLock", title: "Security by default", body: "2FA, address checks, and withdrawal safeguards." },
  { icon: "Chart", title: "Transparent projections", body: "Projected rates, never guaranteed. Always disclosed." },
];

/**
 * Decorative brand panel shown beside auth forms on large screens. Purely
 * presentational (aria-hidden) — the form is the accessible content. The
 * animated arc echoes the Meridian mark and freezes under reduced-motion.
 */
export function AuthAside() {
  const reduced = usePrefersReducedMotion();

  return (
    <aside
      aria-hidden="true"
      className="relative hidden overflow-hidden bg-elevated lg:block"
    >
      {/* ambient aurora */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-0 h-[520px] w-[520px] rounded-full bg-aurora opacity-30 blur-3xl" />
        <div className="absolute inset-0 bg-grid-faint opacity-[0.4]" />
      </div>

      {/* animated arc field */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 600 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="auth-arc" x1="0" y1="900" x2="600" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="rgb(var(--c-brand-teal))" />
            <stop offset="0.5" stopColor="rgb(var(--c-brand))" />
            <stop offset="1" stopColor="rgb(var(--c-brand-violet))" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((i) => (
          <motion.path
            key={i}
            d={`M-40 ${380 + i * 90} C 150 ${260 + i * 90}, 300 ${520 + i * 90}, 640 ${300 + i * 90}`}
            fill="none"
            stroke="url(#auth-arc)"
            strokeWidth="1.5"
            strokeOpacity={0.25 - i * 0.04}
            initial={reduced ? false : { pathLength: 0 }}
            animate={reduced ? undefined : { pathLength: 1 }}
            transition={{ duration: 2.4, delay: i * 0.18, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}
        {/* the signature meridian point tracing a growth curve */}
        {!reduced ? (
          <motion.circle
            r="5"
            fill="rgb(var(--c-brand-violet))"
            initial={{ offsetDistance: "0%" }}
            animate={{ offsetDistance: "100%" }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", repeatType: "reverse" }}
            style={{ offsetPath: 'path("M-40 470 C 150 350, 300 610, 640 390")' } as React.CSSProperties}
          />
        ) : null}
      </svg>

      {/* content */}
      <div className="relative flex h-full flex-col justify-between p-12">
        <div className="inline-flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-[10px] border border-line-strong/15 bg-gradient-to-br from-elevated to-overlay">
            <svg width="21" height="21" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path d="M4 23 C 10 23, 11 8, 16 8 C 21 8, 22 23, 28 23" stroke="url(#auth-arc)" strokeWidth="2.6" strokeLinecap="round" fill="none" />
              <circle cx="16" cy="8" r="2.1" fill="rgb(var(--c-brand-violet))" />
            </svg>
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-ink">Meridian</span>
        </div>

        <div>
          <h2 className="max-w-sm font-display text-3xl font-semibold leading-tight tracking-tight text-ink">
            Invest smarter. Build for the future.
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            A transparent home for digital-asset investing — where every balance ties back to a verifiable ledger.
          </p>

          <ul className="mt-8 space-y-4">
            {HIGHLIGHTS.map((h, i) => {
              const Glyph = Icon[h.icon];
              return (
                <motion.li
                  key={h.title}
                  className="flex items-start gap-3.5"
                  initial={reduced ? false : { opacity: 0, x: -12 }}
                  animate={reduced ? undefined : { opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.12, duration: 0.5 }}
                >
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-brand/20 bg-brand/5 text-brand-soft">
                    <Glyph size={18} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">{h.title}</p>
                    <p className="text-sm text-muted">{h.body}</p>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </div>

        <p className="max-w-sm text-xs leading-relaxed text-faint">
          Investing involves risk, including the possible loss of principal. Figures shown are illustrative and not
          guarantees of future performance.
        </p>
      </div>
    </aside>
  );
}
