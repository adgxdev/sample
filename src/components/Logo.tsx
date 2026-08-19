"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * Meridian wordmark + Arc mark. The Arc is the brand signature: a luminous
 * curve that reads simultaneously as a navigational meridian and a portfolio
 * growth line. `animated` draws the stroke on mount.
 */
export function Logo({
  className,
  href = "/",
  animated = false,
  showWord = true,
  size = 34,
}: {
  className?: string;
  href?: string | null;
  animated?: boolean;
  showWord?: boolean;
  size?: number;
}) {
  const mark = (
    <span className="inline-flex items-center gap-2.5">
      <span
        className="relative inline-grid place-items-center rounded-[10px] border border-line-strong/15 bg-gradient-to-br from-elevated to-overlay"
        style={{ width: size, height: size }}
      >
        <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="logo-arc" x1="4" y1="26" x2="28" y2="6" gradientUnits="userSpaceOnUse">
              <stop stopColor="rgb(var(--c-brand-teal))" />
              <stop offset="0.5" stopColor="rgb(var(--c-brand))" />
              <stop offset="1" stopColor="rgb(var(--c-brand-violet))" />
            </linearGradient>
          </defs>
          <path
            d="M4 23 C 10 23, 11 8, 16 8 C 21 8, 22 23, 28 23"
            stroke="url(#logo-arc)"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
            className={cn(animated && "draw-path")}
            style={animated ? ({ ["--len" as string]: "60", animation: "draw 1.4s cubic-bezier(0.22,1,0.36,1) forwards" } as React.CSSProperties) : undefined}
          />
          <circle cx="16" cy="8" r="2.1" fill="rgb(var(--c-brand-violet))" />
        </svg>
      </span>
      {showWord ? (
        <span className="font-display text-lg font-semibold tracking-tight text-ink">Meridian</span>
      ) : null}
      <style jsx>{`
        @keyframes draw {
          to {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </span>
  );

  if (href === null) return <span className={cn(className)}>{mark}</span>;
  return (
    <Link href={href} className={cn("focus-ring inline-flex", className)} aria-label="Meridian home">
      {mark}
    </Link>
  );
}
