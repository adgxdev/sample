"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Icon, type IconName } from "@/components/icons/Icon";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { cn } from "@/lib/cn";

type Tone = "brand" | "gain" | "loss" | "pending" | "info" | "neutral";

const ICON_TONE: Record<Tone, string> = {
  brand: "bg-brand/10 text-brand-soft",
  gain: "bg-gain/10 text-gain",
  loss: "bg-loss/10 text-loss",
  pending: "bg-pending/10 text-pending",
  info: "bg-info/10 text-info",
  neutral: "bg-elevated text-muted",
};

/**
 * Metric card for the dashboard (PRD §41). The number animates into place but
 * the `value` prop is always the source of truth. An optional `delta` line and
 * `hint` add context; never implies a figure the store didn't derive.
 */
export function StatCard({
  label,
  value,
  format = (n) => n.toLocaleString(),
  icon,
  tone = "neutral",
  hint,
  delta,
  href,
  index = 0,
}: {
  label: string;
  value: number;
  format?: (n: number) => string;
  icon: IconName;
  tone?: Tone;
  hint?: string;
  delta?: { value: string; direction: "up" | "down" | "flat" };
  href?: string;
  index?: number;
}) {
  const Glyph = Icon[icon];

  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className={cn("grid h-10 w-10 place-items-center rounded-xl", ICON_TONE[tone])}>
          <Glyph size={20} />
        </span>
        {href ? (
          <span className="text-faint transition-colors group-hover:text-brand-soft">
            <Icon.ArrowUpRight size={18} />
          </span>
        ) : delta ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular",
              delta.direction === "up" && "bg-gain/10 text-gain",
              delta.direction === "down" && "bg-loss/10 text-loss",
              delta.direction === "flat" && "bg-elevated text-muted",
            )}
          >
            {delta.value}
          </span>
        ) : null}
      </div>

      <div className="mt-4">
        <p className="text-sm text-muted">{label}</p>
        <p className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink tabular">
          <AnimatedNumber value={value} format={format} />
        </p>
        {hint ? <p className="mt-1 text-xs text-faint">{hint}</p> : null}
      </div>
    </>
  );

  const className = cn(
    "card group relative overflow-hidden p-5",
    href && "focus-ring block transition-all duration-300 hover:border-brand/40 hover:shadow-lift",
  );

  const content = href ? (
    <Link href={href} className={className}>
      {inner}
    </Link>
  ) : (
    <div className={className}>{inner}</div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
    >
      {content}
    </motion.div>
  );
}
