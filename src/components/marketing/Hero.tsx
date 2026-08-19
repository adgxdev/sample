"use client";

import { motion } from "framer-motion";
import { ButtonLink } from "@/components/ui/Button";
import { Sparkline } from "@/components/ui/Chart";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { HeroArc } from "./HeroArc";
import { Icon } from "@/components/icons/Icon";
import { formatUsd } from "@/lib/format";

const ease = [0.22, 1, 0.36, 1] as const;

function Word({ children, delay }: { children: React.ReactNode; delay: number }) {
  return (
    <motion.span
      className="inline-block"
      initial={{ opacity: 0, y: "0.4em" }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease }}
    >
      {children}&nbsp;
    </motion.span>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-40">
      {/* Ambient aurora + grid come from the shared <MarketingBackdrop> in the
          layout, so the landing hero blends seamlessly with every other page. */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left: copy */}
          <div>
            <motion.a
              href="/markets"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }}
              className="focus-ring group inline-flex items-center gap-2 rounded-full border border-line-strong/15 bg-elevated/60 px-3 py-1.5 text-xs font-medium text-muted backdrop-blur"
            >
              <span className="flex h-1.5 w-1.5 items-center justify-center">
                <span className="absolute h-1.5 w-1.5 animate-ping rounded-full bg-gain/70" />
                <span className="h-1.5 w-1.5 rounded-full bg-gain" />
              </span>
              Live market data
              <Icon.ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
            </motion.a>

            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              <Word delay={0.05}>Invest</Word>
              <Word delay={0.12}>smarter.</Word>
              <br className="hidden sm:block" />
              <span className="text-aurora">
                <Word delay={0.2}>Build</Word>
                <Word delay={0.27}>for</Word>
                <Word delay={0.34}>the</Word>
                <Word delay={0.41}>future.</Word>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5, ease }}
              className="mt-6 max-w-xl text-lg leading-relaxed text-muted"
            >
              Meridian is a managed investment platform. Deposit, choose a plan, and our team trades
              stocks, digital assets, forex, precious metals, and ETFs on your behalf — with every
              balance built on ledger-accurate accounting, never a number we made up.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.62, ease }}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <ButtonLink href="/register" size="lg">
                Create free account
                <Icon.ArrowRight size={18} />
              </ButtonLink>
              <ButtonLink href="/investment" variant="outline" size="lg">
                See how it works
              </ButtonLink>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.8 }}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-faint"
            >
              <span className="inline-flex items-center gap-2">
                <Icon.ShieldLock size={16} className="text-brand-soft" />
                Ledger-based accounting
              </span>
              <span className="inline-flex items-center gap-2">
                <Icon.Repeat size={16} className="text-brand-soft" />
                Multi-market trading
              </span>
              <span className="inline-flex items-center gap-2">
                <Icon.Scale size={16} className="text-brand-soft" />
                Transparent by design
              </span>
            </motion.div>
          </div>

          {/* Right: arc + floating preview card */}
          <div className="relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.2, ease }}
            >
              <HeroArc />
            </motion.div>

            <FloatingCard />
          </div>
        </div>
      </div>
    </section>
  );
}

/** A tastefully faux "portfolio" preview — clearly a product illustration, not a user's real balance. */
function FloatingCard() {
  const spark = [12, 12.4, 12.1, 12.9, 13.4, 13.1, 14.2, 14.0, 14.9, 15.6, 15.2, 16.4];
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.9, ease }}
      className="absolute -bottom-6 left-2 w-[290px] sm:left-0"
    >
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="glass rounded-2xl border border-line-strong/12 p-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-faint">Illustrative portfolio</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-gain/10 px-2 py-0.5 text-xs font-medium text-gain">
            <Icon.ArrowUpRight size={12} />
            +18.4%
          </span>
        </div>
        <div className="mt-2 tabular font-display text-2xl font-semibold text-ink">
          <AnimatedNumber value={16423.5} format={(n) => formatUsd(n)} />
        </div>
        <div className="mt-3">
          <Sparkline data={spark} width={258} height={44} tone="gain" id="hero-spark" />
        </div>
        <p className="mt-2 text-[11px] leading-snug text-faint">
          Illustrative only — not a performance guarantee.
        </p>
      </motion.div>
    </motion.div>
  );
}
