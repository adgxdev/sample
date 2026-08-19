import Link from "next/link";
import type { InvestmentPlan } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { planRateSummary, planLimits } from "@/lib/plan-display";
import { formatUsd } from "@/lib/format";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

/**
 * Plan card — the shared unit of the Plans section and the dashboard plans page.
 * Shows projected rates with honest labelling (never "guaranteed APY").
 */
export function PlanCard({
  plan,
  highlight = false,
  href = `/plans/${plan.id}`,
  className,
}: {
  plan: InvestmentPlan;
  highlight?: boolean;
  href?: string;
  className?: string;
}) {
  const rate = planRateSummary(plan);
  const limits = planLimits(plan);

  return (
    <Link
      href={href}
      className={cn(
        "focus-ring group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift",
        highlight
          ? "border-brand/40 shadow-[0_0_0_1px_rgb(var(--c-brand)/0.35),0_24px_60px_-24px_rgb(var(--c-brand)/0.45)]"
          : "border-line-strong/12 hover:border-brand/30",
        className,
      )}
    >
      {highlight ? (
        <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-brand/15 px-2.5 py-1 text-[11px] font-semibold text-brand-soft">
          <Icon.Sparkles size={12} />
          Popular
        </span>
      ) : null}

      <div className="flex items-center gap-2.5">
        <Badge tone={plan.riskLevel === "High" ? "loss" : plan.riskLevel === "Growth" ? "pending" : "info"}>
          {plan.riskLevel}
        </Badge>
        <span className="text-xs text-faint">{plan.durationDays} days</span>
      </div>

      <h3 className="mt-4 font-display text-xl font-semibold text-ink">{plan.name}</h3>
      <p className="mt-1 text-sm text-muted">{plan.tagline}</p>

      <div className="mt-5 rounded-xl border border-line-strong/10 bg-elevated/50 p-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-faint">
              {rate.isVariable ? "Projected annual" : `Projected ${rate.frequency.toLowerCase()}`}
            </p>
            <p className="mt-0.5 font-display text-3xl font-semibold text-aurora tabular">
              {rate.perPeriodPct}
            </p>
          </div>
          {!rate.isVariable ? (
            <div className="text-right">
              <p className="text-[11px] font-medium uppercase tracking-wide text-faint">Term</p>
              <p className="mt-0.5 font-display text-lg font-semibold text-ink tabular">
                {rate.projectedTermPct}
              </p>
            </div>
          ) : null}
        </div>
        <p className="mt-3 border-t border-line-strong/8 pt-3 text-[11px] leading-snug text-faint">
          Projected, not guaranteed. Capital at risk.
        </p>
      </div>

      <dl className="mt-5 space-y-2.5 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-muted">Minimum</dt>
          <dd className="tabular font-medium text-ink">{limits.min}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-muted">Maximum</dt>
          <dd className="tabular font-medium text-ink">{limits.max}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-muted">Lock-in</dt>
          <dd className="font-medium text-ink">{plan.lockPeriodDays} days</dd>
        </div>
      </dl>

      <div className="mt-auto pt-6">
        <span className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand/30 bg-brand/5 py-2.5 text-sm font-semibold text-brand-soft transition-colors group-hover:bg-brand group-hover:text-white">
          View plan
          <Icon.ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

/** Mini version for the dashboard invest page — shows just the essentials. */
export function PlanCardMini({ plan, className }: { plan: InvestmentPlan; className?: string }) {
  const rate = planRateSummary(plan);
  return (
    <Link
      href={`/plans/${plan.id}`}
      className={cn(
        "focus-ring flex items-center justify-between gap-3 rounded-xl border border-line-strong/12 bg-surface px-4 py-3.5 transition-colors hover:border-brand/30 hover:bg-elevated/40",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <div className="grid h-9 w-9 place-items-center rounded-lg bg-brand/10 text-brand-soft">
          <Icon.Layers size={17} />
        </div>
        <div>
          <p className="text-sm font-semibold text-ink">{plan.name}</p>
          <p className="text-xs text-faint">{plan.durationDays} days · min {formatUsd(plan.minInvestment)}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-semibold text-aurora tabular">{rate.perPeriodPct}</p>
        <p className="text-[11px] text-faint">{rate.frequency.toLowerCase()}</p>
      </div>
    </Link>
  );
}
