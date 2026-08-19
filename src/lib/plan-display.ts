import type { InvestmentPlan } from "@/types";
import { formatPercent, formatUsd } from "@/lib/format";

/**
 * Presents a plan's projected rate honestly. Plans accrue per-period (daily or
 * weekly); we show the per-period rate AND a projected term figure, always
 * labelled "projected" and never as a guaranteed APY. This helper centralizes
 * that framing so no component invents its own numbers.
 */
export function planRateSummary(plan: InvestmentPlan) {
  const perPeriodPct = formatPercent(plan.projectedRate);

  // Number of accrual periods across the whole term.
  const periodDays = plan.returnFrequency === "Weekly" ? 7 : plan.returnFrequency === "Monthly" ? 30 : 1;
  const periods = Math.max(1, Math.round(plan.durationDays / periodDays));

  // Simple (non-compounded) projected term return for a headline figure.
  const projectedTermFraction =
    plan.returnType === "variable" ? plan.projectedRate : plan.projectedRate * periods;

  return {
    perPeriodLabel: `${perPeriodPct} ${plan.returnFrequency.toLowerCase()}`,
    perPeriodPct,
    periods,
    projectedTermPct: formatPercent(projectedTermFraction),
    projectedTermFraction,
    frequency: plan.returnFrequency,
    isVariable: plan.returnType === "variable",
  };
}

export function planLimits(plan: InvestmentPlan) {
  const min = formatUsd(plan.minInvestment);
  const max = plan.maxInvestment == null ? "No maximum" : formatUsd(plan.maxInvestment);
  return { min, max };
}
