"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { motion } from "framer-motion";
import { getPlan } from "@/data/plans";
import { InvestFlow } from "@/components/dashboard/InvestFlow";
import { RiskBadge, Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/icons/Icon";
import { planRateSummary, planLimits } from "@/lib/plan-display";
import { formatPercent } from "@/lib/format";

export default function DashboardPlanDetailPage({ params }: { params: { id: string } }) {
  const plan = getPlan(params.id);
  if (!plan) notFound();

  const rate = planRateSummary(plan);
  const limits = planLimits(plan);

  const facts: { label: string; value: string }[] = [
    { label: "Risk level", value: plan.riskLevel },
    { label: `Projected ${rate.frequency.toLowerCase()} rate`, value: rate.perPeriodPct },
    ...(!rate.isVariable ? [{ label: "Projected term return", value: rate.projectedTermPct }] : []),
    { label: "Duration", value: `${plan.durationDays} days` },
    { label: "Minimum", value: limits.min },
    { label: "Maximum", value: limits.max },
    { label: "Lock-in period", value: `${plan.lockPeriodDays} days` },
    { label: "Platform fee", value: formatPercent(plan.feeRate) },
    {
      label: "Early withdrawal",
      value:
        plan.earlyWithdrawal === "not-allowed"
          ? "Not allowed"
          : plan.earlyWithdrawal === "penalty"
            ? `Penalty ${formatPercent(plan.earlyWithdrawalPenaltyRate ?? 0)}`
            : "Allowed",
    },
    { label: "Return frequency", value: plan.returnFrequency },
  ];

  return (
    <div>
      {/* Back */}
      <Link
        href="/user/plans"
        className="focus-ring mb-5 inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted transition-colors hover:text-ink"
      >
        <Icon.ChevronRight size={16} className="rotate-180" />
        All plans
      </Link>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* Left: plan info */}
        <motion.div
          className="xl:col-span-3"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <RiskBadge level={plan.riskLevel} />
            <Badge tone="neutral">{plan.durationDays}-day term</Badge>
            {plan.id === "plan_classic" ? <Badge tone="brand">Popular</Badge> : null}
          </div>

          <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink">{plan.name} plan</h2>
          <p className="mt-2 text-muted">{plan.tagline}</p>
          <p className="mt-4 leading-relaxed text-muted">{plan.description}</p>

          {/* Rate highlight */}
          <div className="mt-6 flex flex-wrap gap-4">
            <div className="rounded-2xl border border-brand/25 bg-brand/5 px-5 py-4">
              <p className="text-[11px] font-medium uppercase tracking-wide text-faint">
                Projected {rate.isVariable ? "annual" : rate.frequency.toLowerCase()}
              </p>
              <p className="mt-1 font-display text-3xl font-semibold text-aurora tabular">{rate.perPeriodPct}</p>
            </div>
            {!rate.isVariable ? (
              <div className="rounded-2xl border border-line-strong/12 bg-elevated/40 px-5 py-4">
                <p className="text-[11px] font-medium uppercase tracking-wide text-faint">Projected term</p>
                <p className="mt-1 font-display text-3xl font-semibold text-ink tabular">{rate.projectedTermPct}</p>
              </div>
            ) : null}
          </div>

          {/* Terms */}
          <h3 className="mt-8 font-display text-lg font-semibold text-ink">Plan terms</h3>
          <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-0 sm:grid-cols-2">
            {facts.map((f) => (
              <div key={f.label} className="flex items-center justify-between border-b border-line-strong/10 py-3 text-sm">
                <dt className="text-muted">{f.label}</dt>
                <dd className="font-medium text-ink tabular">{f.value}</dd>
              </div>
            ))}
          </dl>

          {/* Highlights */}
          {plan.highlights.length > 0 ? (
            <>
              <h3 className="mt-8 font-display text-lg font-semibold text-ink">Highlights</h3>
              <ul className="mt-3 space-y-2">
                {plan.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-muted">
                    <Icon.CheckCircle size={17} className="mt-0.5 shrink-0 text-gain" />
                    {h}
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          {/* Eligibility + disclosure */}
          <div className="mt-8 space-y-3">
            <div className="flex items-start gap-2.5 rounded-xl border border-line-strong/10 bg-elevated/40 p-4 text-sm text-muted">
              <Icon.User size={17} className="mt-0.5 shrink-0 text-brand-soft" />
              <div>
                <span className="font-medium text-ink">Eligibility: </span>
                {plan.eligibility}
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-pending/25 bg-pending/5 p-4 text-sm text-pending">
              <Icon.Alert size={17} className="mt-0.5 shrink-0" />
              <div>
                <span className="font-medium">Disclosure: </span>
                {plan.disclosure}{" "}
                <Link href="/risk-disclosure" className="font-medium underline underline-offset-2">Read full risk disclosure</Link>.
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right: invest flow (sticky) */}
        <div className="xl:col-span-2">
          <div className="xl:sticky xl:top-24">
            <InvestFlow plan={plan} />
          </div>
        </div>
      </div>
    </div>
  );
}
