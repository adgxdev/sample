"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { Icon } from "@/components/icons/Icon";

/**
 * Copy-to-clipboard button with a success flip. Used for deposit addresses,
 * reference codes, referral links, etc.
 */
export function CopyButton({
  value,
  label = "Copy",
  className,
  size = 16,
  onCopied,
}: {
  value: string;
  label?: string;
  className?: string;
  size?: number;
  onCopied?: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback for insecure contexts / older browsers
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    onCopied?.();
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "focus-ring inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted transition-colors hover:text-ink",
        className,
      )}
      aria-label={copied ? "Copied" : label}
    >
      <span className="relative grid h-4 w-4 place-items-center">
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span key="ok" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ duration: 0.15 }} className="absolute text-gain">
              <Icon.Check size={size} />
            </motion.span>
          ) : (
            <motion.span key="copy" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ duration: 0.15 }} className="absolute">
              <Icon.Copy size={size} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}
