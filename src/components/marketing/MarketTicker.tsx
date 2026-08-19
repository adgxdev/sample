"use client";

import { useMarketData } from "@/hooks/useMarketData";
import { Sparkline } from "@/components/ui/Chart";
import { formatUsd, formatPercentSigned } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { MarketAsset } from "@/types";

/**
 * Infinite market marquee. Duplicates the row so the CSS translate loops
 * seamlessly. Pauses on hover and freezes entirely under prefers-reduced-motion
 * (handled by the .animate-ticker rule in globals). Data comes from the live
 * market hook with a clearly-flagged fallback.
 */
export function MarketTicker() {
  const { assets, live } = useMarketData(60_000);
  const row = assets.slice(0, 10);
  if (row.length === 0) return null;

  return (
    <div className="relative border-y border-line-strong/10 bg-surface/40 py-3">
      {/* edge fades */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-canvas to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-canvas to-transparent" />

      <div className="group flex overflow-hidden">
        <Marquee assets={row} live={live} />
        <Marquee assets={row} live={live} ariaHidden />
      </div>
    </div>
  );
}

function Marquee({ assets, live, ariaHidden }: { assets: MarketAsset[]; live: boolean; ariaHidden?: boolean }) {
  return (
    <div
      className="flex shrink-0 animate-ticker items-center gap-8 pr-8 group-hover:[animation-play-state:paused]"
      aria-hidden={ariaHidden}
    >
      {assets.map((a) => {
        const up = a.change24h >= 0;
        return (
          <div key={a.symbol} className="flex items-center gap-2.5 whitespace-nowrap">
            <span className="font-display text-sm font-semibold text-ink">{a.symbol}</span>
            <span className="tabular text-sm text-muted">{formatUsd(a.price)}</span>
            <span className={cn("tabular text-xs font-medium", up ? "text-gain" : "text-loss")}>
              {formatPercentSigned(a.change24h)}
            </span>
            {a.spark && a.spark.length > 1 ? (
              <Sparkline data={a.spark} width={54} height={20} id={`tick-${a.symbol}`} />
            ) : null}
          </div>
        );
      })}
      {!live ? (
        <span className="rounded-full border border-line-strong/15 px-2 py-0.5 text-[10px] font-medium text-faint">
          indicative
        </span>
      ) : null}
    </div>
  );
}
