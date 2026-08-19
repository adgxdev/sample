"use client";

import { Icon } from "@/components/icons/Icon";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/Progress";
import { formatUsd, formatDate } from "@/lib/format";
import { maturityProgress, daysRemaining } from "@/lib/returns";
import type { SeedInvestment } from "@/data/demo";
import { cn } from "@/lib/cn";

/**
 * Active/closed investment summary card (PRD §44). Progress and days-remaining
 * are derived from the start/maturity dates via the returns engine — no static
 * "percent complete" is ever stored. Returns are labeled projected.
 */
export function InvestmentCard({ investment, className }: { investment: SeedInvestment; className?: string }) {
  const isActive = investment.status === "Active";
  const progress = maturityProgress(investment.startDate, investment.maturityDate);
  const remaining = daysRemaining(investment.maturityDate);

  return (
    <div className={cn("card p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand-soft">
            <Icon.Plans size={20} />
          </span>
          <div>
            <p className="font-display text-base font-semibold text-ink">{investment.planName} plan</p>
            <p className="text-xs text-faint">Started {formatDate(investment.startDate)}</p>
          </div>
        </div>
        <StatusBadge status={investment.status} />
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-4">
        <div>
          <dt className="text-xs text-muted">Principal</dt>
          <dd className="mt-0.5 font-semibold text-ink tabular">{formatUsd(investment.principalAmount)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">{isActive ? "Projected return" : "Realized return"}</dt>
          <dd className="mt-0.5 font-semibold text-gain tabular">
            +{formatUsd(isActive ? investment.projectedReturn : investment.realizedReturn)}
          </dd>
        </div>
      </dl>

      {isActive ? (
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-muted">Maturity progress</span>
            <span className="font-medium text-ink tabular">
              {remaining === 0 ? "Matures today" : `${remaining} day${remaining === 1 ? "" : "s"} left`}
            </span>
          </div>
          <ProgressBar value={progress} animate={false} label={`Maturity progress ${Math.round(progress * 100)}%`} />
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-faint">
            <span>{formatDate(investment.startDate)}</span>
            <span>Matures {formatDate(investment.maturityDate)}</span>
          </div>
        </div>
      ) : (
        <div className="mt-5 flex items-center gap-2 rounded-lg bg-elevated/60 px-3 py-2 text-xs text-muted">
          <Icon.CheckCircle size={15} className="text-gain" />
          Completed on {formatDate(investment.maturityDate)}
        </div>
      )}

      {isActive ? (
        <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-relaxed text-faint">
          <Icon.Info size={13} className="mt-px shrink-0" />
          Projected figures are illustrative, accrue over the term, and are not guaranteed.
        </p>
      ) : null}
    </div>
  );
}

/** Compact one-line variant for dense lists. */
export function InvestmentRow({ investment }: { investment: SeedInvestment }) {
  const isActive = investment.status === "Active";
  const progress = maturityProgress(investment.startDate, investment.maturityDate);
  const remaining = daysRemaining(investment.maturityDate);

  return (
    <div className="flex items-center gap-4 py-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-soft">
        <Icon.Plans size={17} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium text-ink">{investment.planName}</p>
          <Badge tone={isActive ? "gain" : "neutral"}>{investment.status}</Badge>
        </div>
        {isActive ? (
          <div className="mt-1.5">
            <ProgressBar value={progress} animate={false} className="h-1.5" label={`${Math.round(progress * 100)}% to maturity`} />
          </div>
        ) : (
          <p className="mt-0.5 text-xs text-faint">Matured {formatDate(investment.maturityDate)}</p>
        )}
      </div>
      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold text-ink tabular">{formatUsd(investment.principalAmount)}</p>
        <p className="text-xs text-faint">{isActive ? (remaining === 0 ? "Due today" : `${remaining}d left`) : "Closed"}</p>
      </div>
    </div>
  );
}
