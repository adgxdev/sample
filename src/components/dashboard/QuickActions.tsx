"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Icon } from "@/components/icons/Icon";
import { QUICK_ACTIONS } from "@/config/dashboard";
import { cn } from "@/lib/cn";

const TONE: Record<string, string> = {
  brand: "group-hover:border-brand/40 group-hover:bg-brand/5 [&_.qa-icon]:bg-brand/10 [&_.qa-icon]:text-brand-soft",
  gain: "group-hover:border-gain/40 group-hover:bg-gain/5 [&_.qa-icon]:bg-gain/10 [&_.qa-icon]:text-gain",
  info: "group-hover:border-info/40 group-hover:bg-info/5 [&_.qa-icon]:bg-info/10 [&_.qa-icon]:text-info",
  pending: "group-hover:border-pending/40 group-hover:bg-pending/5 [&_.qa-icon]:bg-pending/10 [&_.qa-icon]:text-pending",
};

/** Quick-action shortcuts row (PRD §41). */
export function QuickActions() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {QUICK_ACTIONS.map((action, i) => {
        const Glyph = Icon[action.icon];
        return (
          <motion.div
            key={action.href}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
          >
            <Link
              href={action.href}
              className={cn(
                "focus-ring group flex items-center gap-3 rounded-2xl border border-line-strong/12 bg-surface p-4 transition-all duration-300",
                TONE[action.tone],
              )}
            >
              <span className="qa-icon grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-elevated text-muted transition-colors">
                <Glyph size={20} />
              </span>
              <span className="text-sm font-semibold text-ink">{action.label}</span>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
