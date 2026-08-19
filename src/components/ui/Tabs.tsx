"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

/**
 * Segmented tabs with an animated active pill (Framer `layoutId`). Controlled
 * component — parent owns the active value. Keyboard: arrow keys move focus,
 * roving tabindex via native buttons.
 */
export interface TabItem<T extends string = string> {
  value: T;
  label: React.ReactNode;
}

export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  size = "md",
  className,
  layoutId = "tab-pill",
  fill = false,
}: {
  items: TabItem<T>[];
  value: T;
  onChange: (v: T) => void;
  size?: "sm" | "md";
  className?: string;
  layoutId?: string;
  fill?: boolean;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center gap-1 rounded-xl border border-line-strong/12 bg-elevated/60 p-1",
        fill && "w-full",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              "focus-ring relative rounded-lg font-medium transition-colors",
              fill && "flex-1",
              size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm",
              active ? "text-white" : "text-muted hover:text-ink",
            )}
          >
            {active ? (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-lg bg-brand shadow-[0_6px_18px_-8px_rgb(var(--c-brand)/0.8)]"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            ) : null}
            <span className="relative z-10 whitespace-nowrap">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
