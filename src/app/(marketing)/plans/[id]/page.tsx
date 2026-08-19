import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PLANS, getPlan } from "@/data/plans";
import { PageHero } from "@/components/marketing/PageHero";
import { PlanCalculator } from "@/components/marketing/PlanCalculator";
import { CtaBanner } from "@/components/marketing/CtaBanner";
import { Reveal } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/icons/Icon";
import { planRateSummary, planLimits } from "@/lib/plan-display";
import { formatPercent } from "@/lib/format";

export function generateStaticParams() {
  return PLANS.map((p) => ({ id: p.id }));
}

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const plan = getPlan(params.id);
  if (!plan) return { title: "Plan not found" };
  const rate = planRateSummary(plan);
  return {
    title: `${plan.name} Plan`,
    description: `${plan.tagline}. Projected ${rate.perPeriodLabel}, ${plan.durationDays}-day term. Illustrative and not guaranteed — capital at risk.`,
    alternates: { canonical: `/plans/${plan.id}` },
  };
}

export default function PlanDetailPage({ params }: { params: { id: string } }) {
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
          : plan.earlyWithdrawal === "allowed"
            ? "Allowed"
            : `Penalty ${plan.earlyWithdrawalPenaltyRate != null ? formatPercent(plan.earlyWithdrawalPenaltyRate) : ""}`.trim(),
    },
    { label: "Return frequency", value: plan.returnFrequency },
  ];

  return (
    <>
      <PageHero
        align="left"
        eyebrow="Investment plan"
        title={
          <span className="flex flex-wrap items-center gap-3">
            {plan.name}
            <Badge tone={plan.riskLevel === "High" ? "loss" : plan.riskLevel === "Growth" ? "pending" : "info"}>
              {plan.riskLevel}
            </Badge>
          </span>
        }
        lead={plan.description}
      >
        <Link
          href="/plans"
          className="focus-ring inline-flex items-center gap-1.5 rounded text-sm font-medium text-muted transition-colors hover:text-ink"
        >
          <Icon.ChevronRight size={15} className="rotate-180" />
          All plans
        </Link>
      </PageHero>

      <section className="pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.35fr]">
            {/* Facts + highlights */}
            <div className="space-y-6">
              <Reveal>
                <div className="card p-6">
                  <h2 className="font-display text-base font-semibold text-ink">Plan terms</h2>
                  <dl className="mt-4 divide-y divide-line-strong/8">
                    {facts.map((f) => (
                      <div key={f.label} className="flex items-center justify-between py-2.5">
                        <dt className="text-sm text-muted">{f.label}</dt>
                        <dd className="tabular text-sm font-medium text-ink">{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-4 text-xs text-faint">Eligibility: {plan.eligibility}</p>
                </div>
              </Reveal>

              <Reveal delay={0.06}>
                <div className="card p-6">
                  <h2 className="font-display text-base font-semibold text-ink">Highlights</h2>
                  <ul className="mt-4 space-y-3">
                    {plan.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-3">
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gain/10 text-gain">
                          <Icon.Check size={13} />
                        </span>
                        <span className="text-sm leading-relaxed text-muted">{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>

            {/* Calculator */}
            <Reveal delay={0.1}>
              <PlanCalculator plan={plan} />
            </Reveal>
          </div>

          {/* Disclosure */}
          <Reveal className="mt-8">
            <div className="rounded-2xl border border-loss/20 bg-loss/5 p-5">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-loss/15 text-loss">
                  <Icon.Alert size={15} />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-loss">Important disclosure</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{plan.disclosure}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Projected returns are illustrative, shown on a simple (non-compounded) basis, and are not guarantees
                    of future performance. Investing involves risk, including the possible loss of principal. See the{" "}
                    <Link href="/risk-disclosure" className="font-medium text-brand-soft underline-offset-2 hover:underline">
                      full risk disclosure
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
