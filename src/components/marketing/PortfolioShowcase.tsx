"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Reveal } from "@/components/ui/Card";
import { AreaChart, DonutChart, type ChartPoint } from "@/components/ui/Chart";
import { Tabs } from "@/components/ui/Tabs";
import { SectionHeading } from "./SectionHeading";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { formatUsd } from "@/lib/format";
import { Icon } from "@/components/icons/Icon";

/**
 * Portfolio-visualization showcase. The series here is explicitly an
 * illustrative sample (labelled as such) — the real dashboard chart is built
 * from ledger-derived activity. This section exists to demonstrate the
 * visualization, not to imply any performance.
 */

const SERIES: Record<string, ChartPoint[]> = {
  "3M": buildSeries(90, 12000, 0.9),
  "6M": buildSeries(180, 9000, 1.4),
  "1Y": buildSeries(365, 6000, 2.2),
};

function buildSeries(days: number, start: number, drift: number): ChartPoint[] {
  const pts: ChartPoint[] = [];
  let v = start;
  const step = Math.max(1, Math.round(days / 40));
  for (let d = 0; d <= days; d += step) {
    // deterministic wiggle so SSR and client match
    const wave = Math.sin(d / 9) * 220 + Math.cos(d / 17) * 140;
    v += drift * 60 + wave * 0.25;
    const date = new Date(Date.now() - (days - d) * 86400000);
    pts.push({ label: date.toLocaleDateString(undefined, { month: "short", day: "numeric" }), value: Math.max(1000, Math.round(v)) });
  }
  return pts;
}

const ALLOCATION = [
  { label: "Equities & ETFs", value: 38, color: "rgb(var(--c-brand))" },
  { label: "Digital assets", value: 30, color: "rgb(var(--c-brand-violet))" },
  { label: "Forex", value: 20, color: "rgb(var(--c-brand-teal))" },
  { label: "Precious metals", value: 12, color: "rgb(var(--c-pending))" },
];

export function PortfolioShowcase() {
  const [range, setRange] = useState<string>("6M");
  const data = SERIES[range];
  const last = data[data.length - 1].value;
  const first = data[0].value;
  const changePct = ((last - first) / first) * 100;

  return (
    <section className="section relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Portfolio insight"
          title="See everything at a glance"
          lead="Interactive charts, allocation breakdowns, and performance over time — all rendered from your real activity in the live app."
        />

        <Reveal className="mt-14">
          <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
            {/* main chart card */}
            <div className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-muted">Sample portfolio value</p>
                  <p className="mt-1 font-display text-3xl font-semibold text-ink tabular">
                    <AnimatedNumber value={last} format={(n) => formatUsd(n)} />
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-gain">
                    <Icon.ArrowUpRight size={15} />
                    {changePct.toFixed(1)}% over {range}
                  </p>
                </div>
                <Tabs
                  items={[
                    { value: "3M", label: "3M" },
                    { value: "6M", label: "6M" },
                    { value: "1Y", label: "1Y" },
                  ]}
                  value={range}
                  onChange={setRange}
                  size="sm"
                />
              </div>
              <div className="mt-6">
                <AreaChart data={data} height={280} id="showcase" formatValue={(n) => formatUsd(n)} tone="gain" />
              </div>
              <p className="mt-3 text-[11px] text-faint">Illustrative sample data — not a performance guarantee.</p>
            </div>

            {/* allocation card */}
            <div className="card flex flex-col p-6">
              <p className="text-sm font-medium text-ink">Allocation</p>
              <div className="mt-4 grid place-items-center">
                <div className="relative">
                  <DonutChart segments={ALLOCATION} size={190} stroke={24} />
                  <div className="absolute inset-0 grid place-items-center text-center">
                    <div>
                      <p className="text-xs text-faint">Assets</p>
                      <p className="font-display text-2xl font-semibold text-ink">{ALLOCATION.length}</p>
                    </div>
                  </div>
                </div>
              </div>
              <ul className="mt-6 space-y-2.5">
                {ALLOCATION.map((seg) => (
                  <li key={seg.label} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-muted">
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: seg.color }} />
                      {seg.label}
                    </span>
                    <span className="tabular font-medium text-ink">{seg.value}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
