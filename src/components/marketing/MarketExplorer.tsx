"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMarketData } from "@/hooks/useMarketData";
import { Sparkline } from "@/components/ui/Chart";
import { Tabs, type TabItem } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/icons/Icon";
import { formatPercentSigned, formatNumber, relativeTime } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { MarketAsset } from "@/types";

type Filter = "all" | "crypto" | "forex" | "commodity";

const FILTERS: TabItem<Filter>[] = [
  { value: "all", label: "All" },
  { value: "crypto", label: "Crypto" },
  { value: "forex", label: "Forex" },
  { value: "commodity", label: "Commodities" },
];

/** Adaptive price formatting: crypto/forex vary wildly in magnitude, so pick
 *  a sensible precision rather than forcing 2 decimals. */
function formatPrice(n: number): string {
  const digits = n >= 1000 ? 2 : n >= 1 ? 2 : n >= 0.01 ? 4 : 6;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

export function MarketExplorer() {
  const { assets, live, loading, error, fetchedAt, refresh } = useMarketData(60_000);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets.filter((a) => {
      const matchesKind = filter === "all" || a.kind === filter;
      const matchesQuery = q === "" || a.symbol.toLowerCase().includes(q) || a.name.toLowerCase().includes(q);
      return matchesKind && matchesQuery;
    });
  }, [assets, filter, query]);

  const showInitialLoading = loading && assets.length === 0;

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs items={FILTERS} value={filter} onChange={setFilter} size="sm" layoutId="markets-filter" />
        <div className="relative sm:w-64">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint">
            <Icon.Search size={16} />
          </span>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search markets"
            aria-label="Search markets"
            className="pl-9"
          />
        </div>
      </div>

      {/* Status row */}
      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-faint">
        <span className="inline-flex items-center gap-1.5">
          <span
            className={cn("h-1.5 w-1.5 rounded-full", live ? "bg-gain animate-pulse" : "bg-pending")}
            aria-hidden="true"
          />
          {live ? "Live prices" : "Indicative prices"}
        </span>
        {fetchedAt ? <span>Updated {relativeTime(fetchedAt)}</span> : null}
        <button
          onClick={() => void refresh()}
          className="focus-ring inline-flex items-center gap-1.5 rounded text-brand-soft hover:text-brand"
        >
          <Icon.Repeat size={13} />
          Refresh
        </button>
        {!live ? (
          <span className="ml-auto max-w-md text-right text-[11px] leading-snug text-faint">
            Crypto is fetched live from a public provider; forex &amp; commodities are illustrative demo values.
          </span>
        ) : null}
      </div>

      {/* Table surface */}
      <div className="card mt-4 overflow-hidden p-0">
        {/* header */}
        <div className="hidden grid-cols-[1.4fr_1fr_0.8fr_0.9fr_1fr] gap-3 border-b border-line-strong/10 px-5 py-3 text-xs font-medium uppercase tracking-wide text-faint md:grid">
          <span>Market</span>
          <span className="text-right">Price</span>
          <span className="text-right">24h</span>
          <span className="text-center">Trend</span>
          <span className="text-right">24h volume</span>
        </div>

        {error && assets.length === 0 ? (
          <div className="p-5">
            <ErrorState onRetry={() => void refresh()} description="We couldn't load market data right now." />
          </div>
        ) : showInitialLoading ? (
          <ul>
            {Array.from({ length: 8 }).map((_, i) => (
              <li key={i} className="border-b border-line-strong/[0.07] px-5 py-4 last:border-0">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-9 w-9 rounded-lg" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-3.5 w-24" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-20" />
                </div>
              </li>
            ))}
          </ul>
        ) : rows.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={<Icon.Search size={22} />}
              title="No markets found"
              description="Try a different search term or filter."
            />
          </div>
        ) : (
          <ul>
            <AnimatePresence initial={false}>
              {rows.map((a) => (
                <MarketRow key={a.symbol} asset={a} />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}

function MarketRow({ asset: a }: { asset: MarketAsset }) {
  const up = a.change24h >= 0;
  return (
    <motion.li
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="border-b border-line-strong/[0.07] px-5 py-4 last:border-0 md:grid md:grid-cols-[1.4fr_1fr_0.8fr_0.9fr_1fr] md:items-center md:gap-3"
    >
      {/* Market */}
      <div className="flex items-center gap-3">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand/10 text-xs font-bold text-brand-soft">
          {a.symbol.slice(0, 2)}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-semibold text-ink">{a.symbol}</span>
            <KindTag kind={a.kind} />
          </div>
          <p className="truncate text-xs text-faint">{a.name}</p>
        </div>
      </div>

      {/* Mobile-stacked values */}
      <div className="mt-3 flex items-center justify-between md:mt-0 md:block md:text-right">
        <span className="text-xs text-faint md:hidden">Price</span>
        <span className="tabular text-sm font-medium text-ink">{formatPrice(a.price)}</span>
      </div>

      <div className="mt-1.5 flex items-center justify-between md:mt-0 md:block md:text-right">
        <span className="text-xs text-faint md:hidden">24h change</span>
        <span className={cn("tabular text-sm font-medium", up ? "text-gain" : "text-loss")}>
          {formatPercentSigned(a.change24h)}
        </span>
      </div>

      <div className="mt-2 flex justify-start md:mt-0 md:justify-center">
        {a.spark && a.spark.length > 1 ? (
          <Sparkline data={a.spark} width={90} height={30} tone={up ? "gain" : "loss"} id={`mkt-${a.symbol}`} />
        ) : (
          <span className="text-xs text-faint">—</span>
        )}
      </div>

      <div className="mt-1.5 flex items-center justify-between md:mt-0 md:block md:text-right">
        <span className="text-xs text-faint md:hidden">24h volume</span>
        <span className="tabular text-sm text-muted">
          {a.volume24h ? `$${formatNumber(a.volume24h / 1_000_000)}M` : "—"}
        </span>
      </div>
    </motion.li>
  );
}

function KindTag({ kind }: { kind: MarketAsset["kind"] }) {
  const tone = kind === "crypto" ? "brand" : kind === "forex" ? "info" : "pending";
  const label = kind === "crypto" ? "Crypto" : kind === "forex" ? "Forex" : "Commodity";
  return (
    <Badge tone={tone} className="hidden sm:inline-flex">
      {label}
    </Badge>
  );
}
