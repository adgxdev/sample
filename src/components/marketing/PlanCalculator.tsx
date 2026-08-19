"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { InvestmentPlan } from "@/types";
import { AreaChart, type ChartPoint } from "@/components/ui/Chart";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/icons/Icon";
import { planRateSummary } from "@/lib/plan-display";
import { formatUsd, formatPercent, formatUsdSigned, clamp } from "@/lib/format";

/**
 * Projected-returns calculator. Mirrors the exact framing of `planRateSummary`:
 * simple (non-compounded) accrual, always labelled "projected, not guaranteed".
 * It never claims a guaranteed outcome and never mutates any stored balance —
 * it's a pure illustrative estimate the visitor controls.
 */
export function PlanCalculator({ plan }: { plan: InvestmentPlan }) {
  const rate = planRateSummary(plan);
  const sliderMax = plan.maxInvestment ?? plan.minInvestment * 10;
  const step = Math.max(1, Math.round((sliderMax - plan.minInvestment) / 100));

  const [raw, setRaw] = useState<number>(plan.minInvestment);

  const amount = clamp(Number.isFinite(raw) ? raw : plan.minInvestment, plan.minInvestment, sliderMax);
  const belowMin = raw < plan.minInvestment;
  const aboveMax = plan.maxInvestment != null && raw > plan.maxInvestment;

  const { fee, grossReturn, netReturn, projectedValue, series } = useMemo(() => {
    const fee = amount * plan.feeRate;
    const grossReturn = amount * rate.projectedTermFraction;
    const netReturn = grossReturn - fee;
    const projectedValue = amount + netReturn;

    // Illustrative growth curve — simple linear accrual across the term's periods.
    const points = Math.min(Math.max(rate.periods, 6), 30);
    const series: ChartPoint[] = [];
    for (let i = 0; i <= points; i++) {
      const frac = i / points;
      series.push({
        label: `Day ${Math.round(frac * plan.durationDays)}`,
        value: amount + netReturn * frac,
      });
    }
    return { fee, grossReturn, netReturn, projectedValue, series };
  }, [amount, plan.feeRate, plan.durationDays, rate.projectedTermFraction, rate.periods]);

  const chips = uniqueChips(plan.minInvestment, sliderMax);

  return (
    <div className="card p-6 sm:p-7">
      <div className="flex items-center gap-2">
        <div className="grid h-9 w-9 place-items-center rounded-lg bg-brand/10 text-brand-soft">
          <Icon.Chart size={18} />
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">Projection calculator</h2>
          <p className="text-xs text-faint">Estimate only — projected, never guaranteed.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-7 lg:grid-cols-2">
        {/* Controls */}
        <div>
          <label htmlFor="calc-amount" className="text-sm font-medium text-muted">
            Investment amount
          </label>
          <div className="mt-2 flex items-center rounded-xl border border-line-strong/15 bg-overlay/60 px-3.5 focus-within:outline focus-within:outline-2 focus-within:outline-brand-soft">
            <span className="text-sm text-faint">$</span>
            <input
              id="calc-amount"
              type="number"
              inputMode="decimal"
              value={Number.isFinite(raw) ? raw : ""}
              min={plan.minInvestment}
              max={plan.maxInvestment ?? undefined}
              step={step}
              onChange={(e) => setRaw(e.target.value === "" ? NaN : Number(e.target.value))}
              className="w-full bg-transparent px-2 py-2.5 text-sm text-ink tabular focus:outline-none"
              aria-describedby="calc-bounds"
            />
          </div>

          <input
            type="range"
            aria-label="Investment amount slider"
            min={plan.minInvestment}
            max={sliderMax}
            step={step}
            value={amount}
            onChange={(e) => setRaw(Number(e.target.value))}
            className="mt-4 w-full accent-brand"
          />

          <div className="mt-3 flex flex-wrap gap-2">
            {chips.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setRaw(c)}
                className="focus-ring rounded-lg border border-line-strong/15 px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:border-brand/40 hover:text-ink"
              >
                {formatUsd(c, { compact: true })}
              </button>
            ))}
          </div>

          <p id="calc-bounds" className="mt-3 text-xs text-faint">
            Minimum {formatUsd(plan.minInvestment)}
            {plan.maxInvestment != null ? ` · Maximum ${formatUsd(plan.maxInvestment)}` : " · No maximum"}
          </p>
          {belowMin ? (
            <p className="mt-1 text-xs font-medium text-pending">
              Below the minimum — showing the projection at {formatUsd(plan.minInvestment)}.
            </p>
          ) : null}
          {aboveMax ? (
            <p className="mt-1 text-xs font-medium text-pending">
              Above the maximum — showing the projection at {formatUsd(plan.maxInvestment as number)}.
            </p>
          ) : null}
        </div>

        {/* Breakdown */}
        <div className="rounded-2xl border border-line-strong/10 bg-elevated/40 p-5">
          <Row label={`Projected ${rate.frequency.toLowerCase()} rate`} value={rate.perPeriodPct} />
          {!rate.isVariable ? (
            <Row label={`Projected term (${plan.durationDays} days)`} value={rate.projectedTermPct} />
          ) : (
            <Row label="Projected annual" value={rate.perPeriodPct} />
          )}
          <Row label="Projected gross return" value={formatUsdSigned(grossReturn)} tone="gain" />
          <Row label={`Platform fee (${formatPercent(plan.feeRate)})`} value={formatUsdSigned(-fee)} tone="loss" />
          <div className="my-3 border-t border-line-strong/10" />
          <Row label="Projected net return" value={formatUsdSigned(netReturn)} tone="gain" strong />
          <motion.div
            key={Math.round(projectedValue)}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            className="mt-4 rounded-xl border border-brand/20 bg-brand/5 p-4"
          >
            <p className="text-[11px] font-medium uppercase tracking-wide text-faint">Projected value at maturity</p>
            <p className="mt-1 font-display text-3xl font-semibold text-aurora tabular">{formatUsd(projectedValue)}</p>
          </motion.div>
        </div>
      </div>

      {/* Growth chart */}
      <div className="mt-6">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-faint">Illustrative projected growth</p>
        <AreaChart
          data={series}
          height={200}
          tone="gain"
          id={`plan-calc-${plan.id}`}
          formatValue={(n) => formatUsd(n, { compact: true })}
        />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-faint">
          Figures are projected on a simple, non-compounded basis and are not guarantees. Capital is at risk.
        </p>
        <ButtonLink href="/register" className="shrink-0">
          Invest with an account
          <Icon.ArrowRight size={16} />
        </ButtonLink>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  tone,
  strong,
}: {
  label: string;
  value: string;
  tone?: "gain" | "loss";
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-sm text-muted">{label}</span>
      <span
        className={
          "tabular text-sm " +
          (strong ? "font-semibold " : "font-medium ") +
          (tone === "gain" ? "text-gain" : tone === "loss" ? "text-loss" : "text-ink")
        }
      >
        {value}
      </span>
    </div>
  );
}

/** Sensible preset chips between min and max, de-duplicated and rounded. */
function uniqueChips(min: number, max: number): number[] {
  const span = max - min;
  const candidates = [min, min + span * 0.25, min + span * 0.5, max].map((n) => roundNice(n));
  return Array.from(new Set(candidates)).filter((n) => n >= min && n <= max);
}

function roundNice(n: number): number {
  if (n < 1000) return Math.round(n / 50) * 50;
  if (n < 100000) return Math.round(n / 500) * 500;
  return Math.round(n / 5000) * 5000;
}
