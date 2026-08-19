"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

/**
 * Progress bar. Used for investment maturity, deposit confirmations, password
 * strength, etc. Always paired with a text label by the caller — never the
 * sole carrier of meaning. `value` is 0–1.
 */
export function ProgressBar({
  value,
  tone = "brand",
  className,
  animate = true,
  label,
}: {
  value: number;
  tone?: "brand" | "gain" | "pending" | "loss";
  className?: string;
  animate?: boolean;
  label?: string;
}) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  const bar: Record<string, string> = {
    brand: "bg-gradient-to-r from-brand-teal via-brand to-brand-violet",
    gain: "bg-gain",
    pending: "bg-pending",
    loss: "bg-loss",
  };
  return (
    <div
      className={cn("h-2 w-full overflow-hidden rounded-full bg-elevated", className)}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <motion.div
        className={cn("h-full rounded-full", bar[tone])}
        initial={animate ? { width: 0 } : false}
        whileInView={animate ? { width: `${pct}%` } : undefined}
        animate={animate ? undefined : { width: `${pct}%` }}
        viewport={{ once: true }}
        style={!animate ? { width: `${pct}%` } : undefined}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

/** Circular progress ring — used for maturity countdowns and score dials. */
export function ProgressRing({
  value,
  size = 56,
  stroke = 5,
  tone = "brand",
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  tone?: "brand" | "gain" | "pending";
  children?: React.ReactNode;
}) {
  const pct = Math.max(0, Math.min(1, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color: Record<string, string> = {
    brand: "rgb(var(--c-brand))",
    gain: "rgb(var(--c-gain))",
    pending: "rgb(var(--c-pending))",
  };
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--c-elevated))" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color[tone]}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c * (1 - pct) }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      {children ? <div className="absolute inset-0 grid place-items-center">{children}</div> : null}
    </div>
  );
}
