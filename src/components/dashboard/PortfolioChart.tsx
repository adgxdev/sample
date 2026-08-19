"use client";

import { useMemo, useState } from "react";
import { Tabs } from "@/components/ui/Tabs";
import { AreaChart } from "@/components/ui/Chart";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/icons/Icon";
import { formatUsd, formatUsdSigned, formatPercentSigned, formatDate } from "@/lib/format";
import type { ChartRange, PortfolioPoint } from "@/types";
import { cn } from "@/lib/cn";

const RANGES: { value: ChartRange; label: string; days: number }[] = [
  { value: "1D", label: "1D", days: 1 },
  { value: "7D", label: "7D", days: 7 },
  { value: "1M", label: "1M", days: 30 },
  { value: "3M", label: "3M", days: 90 },
  { value: "6M", label: "6M", days: 180 },
  { value: "1Y", label: "1Y", days: 365 },
  { value: "ALL", label: "ALL", days: Infinity },
];

/**
 * Portfolio value over time with range filters (PRD §41). The series is the
 * derived source of truth; here we only slice a visible window and compute the
 * change across it — we never fabricate points. Falls back to the widest
 * available window if a short range has too little history to plot.
 */
export function PortfolioChart({ series }: { series: PortfolioPoint[] }) {
  const [range, setRange] = useState<ChartRange>("3M");

  const { points, change, changePct, latest, empty } = useMemo(() => {
    if (series.length === 0) {
      return { points: [], change: 0, changePct: 0, latest: 0, empty: true };
    }
    const cfg = RANGES.find((r) => r.value === range)!;
    const cutoff = Date.now() - cfg.days * 86_400_000;
    let windowed = Number.isFinite(cfg.days)
      ? series.filter((p) => new Date(p.t).getTime() >= cutoff)
      : series;
    // Need at least two points to draw a meaningful line; widen if too sparse.
    if (windowed.length < 2) windowed = series.slice(-Math.min(series.length, 30));

    const first = windowed[0]?.portfolio ?? 0;
    const last = windowed[windowed.length - 1]?.portfolio ?? 0;
    const diff = last - first;
    return {
      points: windowed.map((p) => ({ label: formatDate(p.t), value: p.portfolio })),
      change: diff,
      changePct: first > 0 ? diff / first : 0,
      latest: last,
      empty: false,
    };
  }, [series, range]);

  const up = change >= 0;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm text-muted">Portfolio value</p>
          <p className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink tabular">
            {formatUsd(latest)}
          </p>
          {!empty ? (
            <p className={cn("mt-1 inline-flex items-center gap-1.5 text-sm font-medium tabular", up ? "text-gain" : "text-loss")}>
              <Icon.ArrowUpRight size={15} className={cn(!up && "rotate-90")} />
              {formatUsdSigned(change)} ({formatPercentSigned(changePct)})
              <span className="text-faint">· {RANGES.find((r) => r.value === range)?.label}</span>
            </p>
          ) : null}
        </div>

        <div className="-mx-1 overflow-x-auto pb-1 no-scrollbar sm:mx-0 sm:overflow-visible">
          <Tabs
            items={RANGES.map((r) => ({ value: r.value, label: r.label }))}
            value={range}
            onChange={setRange}
            size="sm"
            layoutId="portfolio-range"
          />
        </div>
      </div>

      <div className="mt-5">
        {empty ? (
          <EmptyState
            icon={<Icon.Chart size={24} />}
            title="No portfolio history yet"
            description="Once you fund your account and start investing, your portfolio performance will appear here."
            compact
          />
        ) : (
          <AreaChart
            data={points}
            height={280}
            tone="auto"
            formatValue={(n) => formatUsd(n)}
            id="portfolio"
          />
        )}
      </div>
    </div>
  );
}
