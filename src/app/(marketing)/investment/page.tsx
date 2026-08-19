import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { Features } from "@/components/marketing/Features";
import { PortfolioShowcase } from "@/components/marketing/PortfolioShowcase";
import { CtaBanner } from "@/components/marketing/CtaBanner";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { Reveal } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/icons/Icon";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "From sign-up to a tracked portfolio: fund in crypto, exchange between assets with locked quotes, invest in transparent plans, and withdraw at maturity.",
  alternates: { canonical: "/investment" },
};

const EXCHANGE_POINTS = [
  { icon: "Lock" as const, title: "Locked quote", body: "The rate you see is the rate you get, held for the life of the quote." },
  { icon: "Clock" as const, title: "Visible expiry", body: "A countdown shows exactly how long a quote is valid before it must refresh." },
  { icon: "Scale" as const, title: "Transparent fees", body: "Platform and network fees are itemised before you confirm — no hidden spread." },
];

export default function InvestmentPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title="From deposit to portfolio, without the mystery"
        lead="A deliberately simple path: fund your account in crypto, move between assets when you want, invest in a plan that fits, and track everything against a transparent ledger."
      />

      {/* Steps (reused) */}
      <HowItWorks />

      {/* Exchange explainer */}
      <section id="exchange" className="section scroll-mt-24 border-t border-line-strong/8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading
                align="left"
                eyebrow="Instant exchange"
                title="Swap assets with no surprises"
                lead="Convert between supported assets on a locked quote with a visible expiry — so you always know the rate and the cost before you commit."
              />
              <div className="mt-8 space-y-4">
                {EXCHANGE_POINTS.map((p, i) => {
                  const Glyph = Icon[p.icon];
                  return (
                    <Reveal key={p.title} delay={i * 0.06}>
                      <div className="flex items-start gap-4">
                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-soft">
                          <Glyph size={19} />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-ink">{p.title}</h3>
                          <p className="mt-1 text-sm leading-relaxed text-muted">{p.body}</p>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
              <div className="mt-8">
                <ButtonLink href="/register">
                  Try the exchange
                  <Icon.ArrowRight size={16} />
                </ButtonLink>
              </div>
            </div>

            {/* Illustrative quote card */}
            <Reveal delay={0.1}>
              <div className="card relative overflow-hidden p-6 sm:p-7">
                <span className="absolute right-4 top-4 rounded-full border border-line-strong/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-faint">
                  Illustrative
                </span>
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-faint">
                  <Icon.Repeat size={14} />
                  Exchange
                </div>

                {/* From */}
                <div className="mt-4 rounded-xl border border-line-strong/10 bg-elevated/40 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-faint">You send</span>
                    <span className="text-xs text-faint">Balance 0.412 BTC</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="tabular font-display text-2xl font-semibold text-ink">0.100</span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-2.5 py-1.5 text-sm font-semibold text-ink ring-1 ring-inset ring-line-strong/12">
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-brand/15 text-[10px] font-bold text-brand-soft">B</span>
                      BTC
                    </span>
                  </div>
                </div>

                {/* Swap divider */}
                <div className="relative my-2 flex justify-center">
                  <div className="grid h-9 w-9 place-items-center rounded-full border border-line-strong/15 bg-surface text-brand-soft">
                    <Icon.ChevronDown size={18} />
                  </div>
                </div>

                {/* To */}
                <div className="rounded-xl border border-line-strong/10 bg-elevated/40 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-faint">You receive</span>
                    <span className="text-xs text-faint">Est. after fees</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="tabular font-display text-2xl font-semibold text-aurora">5,943.20</span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-2.5 py-1.5 text-sm font-semibold text-ink ring-1 ring-inset ring-line-strong/12">
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-teal/20 text-[10px] font-bold text-brand-teal">T</span>
                      USDT
                    </span>
                  </div>
                </div>

                {/* Fee + expiry */}
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Rate</dt>
                    <dd className="tabular text-ink">1 BTC ≈ 59,842 USDT</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Platform fee</dt>
                    <dd className="tabular text-ink">≈ 24.10 USDT</dd>
                  </div>
                </dl>

                <div className="mt-4 flex items-center gap-2 rounded-lg border border-brand/20 bg-brand/5 px-3 py-2.5">
                  <Icon.Clock size={15} className="text-brand-soft" />
                  <span className="text-xs text-muted">
                    Quote refreshes in <span className="tabular font-semibold text-ink">0:14</span>
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Portfolio tracking (reused) */}
      <PortfolioShowcase />

      {/* Platform capabilities (reused) */}
      <Features />

      <CtaBanner />
    </>
  );
}
