"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Live countdown to a target timestamp. Drives the exchange quote-expiry UI
 * (PRD §47 — quotes expire and must be re-fetched). Calls `onExpire` once when
 * the deadline passes. Pauses cleanly on unmount.
 */
export function Countdown({
  target,
  onExpire,
  className,
  render,
}: {
  target: number;
  onExpire?: () => void;
  className?: string;
  render?: (secondsLeft: number) => React.ReactNode;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  const msLeft = Math.max(0, target - now);
  const secondsLeft = Math.ceil(msLeft / 1000);

  useEffect(() => {
    if (msLeft <= 0) onExpire?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [msLeft <= 0]);

  if (render) return <>{render(secondsLeft)}</>;

  const urgent = secondsLeft <= 5;
  return (
    <span
      className={cn(
        "tabular inline-flex items-center gap-1.5 text-sm font-medium",
        urgent ? "text-loss" : "text-muted",
        className,
      )}
      aria-live="polite"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
      {secondsLeft > 0 ? `${secondsLeft}s` : "Expired"}
    </span>
  );
}
