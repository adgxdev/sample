"use client";

import { motion } from "framer-motion";
import { passwordStrength } from "@/lib/validate";
import { cn } from "@/lib/cn";

const TONE = ["bg-loss", "bg-loss", "bg-pending", "bg-info", "bg-gain"] as const;
const TEXT_TONE = ["text-loss", "text-loss", "text-pending", "text-info", "text-gain"] as const;

/**
 * Password strength meter. Purely advisory feedback driven by the shared
 * `passwordStrength` helper — four segments plus a label. Announced politely to
 * assistive tech without stealing focus.
 */
export function PasswordMeter({ value, className }: { value: string; className?: string }) {
  const { score, label } = passwordStrength(value);
  const show = value.length > 0;

  return (
    <div className={cn("space-y-1.5", className)} aria-hidden={!show}>
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((i) => {
          const filled = show && i < score;
          return (
            <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line-strong/15">
              <motion.span
                className={cn("block h-full rounded-full", filled ? TONE[score] : "bg-transparent")}
                initial={false}
                animate={{ scaleX: filled ? 1 : 0 }}
                style={{ transformOrigin: "left" }}
                transition={{ duration: 0.3 }}
              />
            </span>
          );
        })}
      </div>
      {show ? (
        <p className={cn("text-xs font-medium", TEXT_TONE[score])} role="status" aria-live="polite">
          Password strength: {label}
        </p>
      ) : null}
    </div>
  );
}
