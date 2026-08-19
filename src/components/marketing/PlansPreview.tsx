import Link from "next/link";
import { PLANS } from "@/data/plans";
import { Reveal } from "@/components/ui/Card";
import { SectionHeading } from "./SectionHeading";
import { PlanCard } from "./PlanCard";
import { Icon } from "@/components/icons/Icon";

/** Landing plans preview — shows three representative plans and links to all. */
export function PlansPreview() {
  const featured = PLANS.filter((p) => ["plan_beginners", "plan_classic", "plan_advanced"].includes(p.id));

  return (
    <section className="section relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-1/3 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-aurora opacity-30 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Investment plans"
          title="Plans for every stage of the journey"
          lead="Transparent terms, projected rates, and clear disclosures — pick what matches your goals and risk appetite."
        />

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {featured.map((plan, i) => (
            <Reveal key={plan.id} delay={i * 0.08}>
              <PlanCard plan={plan} highlight={plan.id === "plan_classic"} />
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1} className="mt-10 text-center">
          <Link
            href="/plans"
            className="focus-ring inline-flex items-center gap-2 rounded-xl border border-line-strong/20 px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-brand/50 hover:bg-brand/5"
          >
            Compare all {PLANS.length} plans
            <Icon.ArrowRight size={16} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
