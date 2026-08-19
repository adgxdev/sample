"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/cn";

/**
 * Lightweight tooltip (PRD §54). Hover + focus triggered so it's keyboard
 * reachable. For rich/interactive content use a Popover instead.
 */
export function Tooltip({
  content,
  children,
  side = "top",
  className,
}: {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: "top" | "bottom";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <span
      className={cn("relative inline-flex", className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      <AnimatePresence>
        {open ? (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: side === "top" ? 4 : -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "pointer-events-none absolute left-1/2 z-50 w-max max-w-[220px] -translate-x-1/2 rounded-lg border border-line-strong/15 bg-overlay px-2.5 py-1.5 text-center text-xs font-medium text-ink shadow-xl",
              side === "top" ? "bottom-full mb-2" : "top-full mt-2",
            )}
          >
            {content}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </span>
  );
}

/** A small "?" affordance that carries a tooltip — used to explain fees, APY basis, etc. */
export function InfoHint({ content }: { content: React.ReactNode }) {
  return (
    <Tooltip content={content}>
      <span
        tabIndex={0}
        className="focus-ring grid h-4 w-4 cursor-help place-items-center rounded-full border border-line-strong/25 text-[10px] font-semibold text-faint hover:text-ink"
        aria-label="More information"
      >
        ?
      </span>
    </Tooltip>
  );
}
