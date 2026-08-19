import type { Metadata } from "next";
import { PLANS } from "@/data/plans";
import { PageHero } from "@/components/marketing/PageHero";
import { PlanCard } from "@/components/marketing/PlanCard";
import { CtaBanner } from "@/components/marketing/CtaBanner";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { Reveal } from "@/components/ui/Card";
import { Table, THead, TH, TR, TD } from "@/components/ui/Table";
import { Icon } from "@/components/icons/Icon";
import { planRateSummary, planLimits } from "@/lib/plan-display";
import { formatPercent } from "@/lib/format";
import type { InvestmentPlan } from "@/types";

export const metadata: Metadata = {
  title: "Investment Plans",
  description:
    "Compare Meridian's investment plans side by side — projected rates, durations, minimums, lock-in periods, and fees. Every figure is illustrative and never guaranteed.",
  alternates: { canonical: "/plans" },
};

function earlyWithdrawalLabel(plan: InvestmentPlan): string {
  if (plan.earlyWithdrawal === "not-allowed") return "Not allowed";
  if (plan.earlyWithdrawal === "allowed") return "Allowed";
  return plan.earlyWithdrawalPenaltyRate != null
    ? `Penalty ${formatPercent(plan.earlyWithdrawalPenaltyRate)}`
    : "With penalty";
}

export default function PlansPage() {
  return (
    <>
      <PageHero
        eyebrow="Investment plans"
        title="Plans for every stage of the journey"
        lead="Transparent terms, projected rates, and clear disclosures. Compare all five plans and choose what matches your goals and risk appetite."
      />

      {/* Cards */}
      <section className="pb-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PLANS.map((plan, i) => (
              <Reveal key={plan.id} delay={i * 0.06}>
                <PlanCard plan={plan} highlight={plan.id === "plan_classic"} />
              </Reveal>
            ))}
            {/* Guidance tile fills the 6th grid cell */}
            <Reveal delay={0.3}>
              <div className="card flex h-full flex-col justify-between bg-gradient-to-br from-brand/12 via-brand-violet/8 to-transparent p-6">
                <div>
                  <div className="mb-4 inline-grid h-12 w-12 place-items-center rounded-xl border border-brand/20 bg-brand/5 text-brand-soft">
                    <Icon.Info size={22} />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-ink">Not sure where to start?</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Rates shown are projected on a simple (non-compounded) basis and are never guaranteed. Read how the
                    numbers are calculated before you commit.
                  </p>
                </div>
                <a
                  href="#how-returns-work"
                  className="focus-ring mt-5 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-brand-soft hover:text-brand"
                >
                  How returns are projected
                  <Icon.ArrowRight size={15} />
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Comparison table */}
      <section className="section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="left"
            eyebrow="Side by side"
            title="Compare every plan"
            lead="The same terms shown on each card, lined up so you can weigh them together."
          />
          <Reveal className="mt-8">
            <div className="card overflow-hidden p-0">
              <Table>
                <THead>
                  <TR>
                    <TH>Plan</TH>
                    <TH>Risk</TH>
                    <TH align="right">Projected rate</TH>
                    <TH align="right">Term</TH>
                    <TH align="right">Minimum</TH>
                    <TH align="right">Maximum</TH>
                    <TH align="right">Lock-in</TH>
                    <TH align="right">Fee</TH>
                    <TH>Early exit</TH>
                  </TR>
                </THead>
                <tbody>
                  {PLANS.map((plan) => {
                    const rate = planRateSummary(plan);
                    const limits = planLimits(plan);
                    return (
                      <TR key={plan.id}>
                        <TD>
                          <div className="font-semibold text-ink">{plan.name}</div>
                          <div className="text-xs text-faint">{plan.tagline}</div>
                        </TD>
                        <TD>{plan.riskLevel}</TD>
                        <TD align="right">
                          <span className="tabular font-medium text-ink">{rate.perPeriodPct}</span>
                          <span className="ml-1 text-xs text-faint">{rate.frequency.toLowerCase()}</span>
                        </TD>
                        <TD align="right">{plan.durationDays} days</TD>
                        <TD align="right" className="tabular">{limits.min}</TD>
                        <TD align="right" className="tabular">{limits.max}</TD>
                        <TD align="right">{plan.lockPeriodDays} days</TD>
                        <TD align="right" className="tabular">{formatPercent(plan.feeRate)}</TD>
                        <TD>{earlyWithdrawalLabel(plan)}</TD>
                      </TR>
                    );
                  })}
                </tbody>
              </Table>
            </div>
          </Reveal>
          <p className="mt-4 text-xs leading-relaxed text-faint">
            Projected rates are illustrative, shown on a simple (non-compounded) basis, and are not guarantees of future
            performance. Fees are charged as a fraction of principal. Eligibility varies by plan.
          </p>
        </div>
      </section>

      {/* How returns work */}
      <section id="how-returns-work" className="section scroll-mt-24 border-t border-line-strong/8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <SectionHeading
              align="left"
              eyebrow="How returns are projected"
              title="Honest math, plainly shown"
              lead="We never present a rate as guaranteed. Here is exactly how the projected figures on each plan are derived."
            />
            <div className="space-y-4">
              {[
                {
                  icon: "Chart" as const,
                  title: "Per-period rate",
                  body: "Each plan states a projected rate for its accrual period — daily, weekly, or monthly. This is the base figure shown on the card.",
                },
                {
                  icon: "Layers" as const,
                  title: "Projected term figure",
                  body: "The headline term figure multiplies the per-period rate by the number of periods in the plan's duration. It is simple, not compounded, to avoid overstating outcomes.",
                },
                {
                  icon: "Scale" as const,
                  title: "Fees and early exit",
                  body: "A platform fee applies to principal, and some plans carry an early-withdrawal penalty. Both are disclosed on the plan before you commit.",
                },
                {
                  icon: "Alert" as const,
                  title: "Never guaranteed",
                  body: "Markets move and projections can be wrong. Capital is at risk, including the possible loss of principal. Only invest what you can afford to lose.",
                },
              ].map((item, i) => {
                const Glyph = Icon[item.icon];
                return (
                  <Reveal key={item.title} delay={i * 0.06}>
                    <div className="flex items-start gap-4 rounded-xl border border-line-strong/10 bg-surface/60 p-4">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-soft">
                        <Glyph size={19} />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted">{item.body}</p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
