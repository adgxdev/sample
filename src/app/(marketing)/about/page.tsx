import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { CtaBanner } from "@/components/marketing/CtaBanner";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { Reveal } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/icons/Icon";

export const metadata: Metadata = {
  title: "About",
  description:
    "Meridian is a modern investment platform built around a simple idea: financial software should be transparent, honest about risk, and calm to use.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "Scale",
    title: "Transparency over theatrics",
    body: "Balances derive from an immutable ledger and reconcile to the penny. We'd rather show the mechanism than hide it behind a number.",
  },
  {
    icon: "Alert",
    title: "Honest about risk",
    body: "Projected returns are always labelled projected — never guaranteed. We don't dress up uncertainty as certainty.",
  },
  {
    icon: "Sparkles",
    title: "Calm by design",
    body: "A focused, uncluttered interface with clear states for loading, empty, and error. No dark patterns, no manufactured urgency.",
  },
  {
    icon: "ShieldLock",
    title: "Secure by default",
    body: "Two-factor authentication, address validation, and withdrawal safeguards are part of the core flows, not optional extras.",
  },
  {
    icon: "User",
    title: "Accessible to everyone",
    body: "Built to WCAG 2.2 AA: keyboard navigable, screen-reader friendly, and respectful of reduced-motion preferences.",
  },
  {
    icon: "Globe",
    title: "Built for the long term",
    body: "Diversified plans and a clear path from deposit to maturity, designed for patient investing rather than gambling.",
  },
];

const VALUES = [
  {
    k: "What we optimise for",
    v: "Clarity. Every figure has a source, every action has a confirmation, and every projection carries its caveat.",
  },
  {
    k: "What we won't do",
    v: "Invent trust signals, guarantee returns, or bury fees. If we haven't earned a claim, we don't make it.",
  },
  {
    k: "Who it's for",
    v: "People who want a transparent, modern home for digital-asset investing — from first-timers to seasoned allocators.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title="Financial software should be honest"
        lead="Meridian is a modern investment platform built around a simple idea: show people exactly how their money is tracked, be candid about risk, and make the whole thing calm to use."
      />

      {/* Mission with animated orbit */}
      <section className="section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading
                align="left"
                eyebrow="Our approach"
                title="Transparency is the product"
                lead="Most platforms ask you to trust a balance. We'd rather show you the ledger it comes from."
              />
              <p className="mt-6 text-sm leading-relaxed text-muted">
                Meridian is designed so that what you see always ties back to a verifiable record. Deposits, exchanges,
                investment returns, and withdrawals are all posted as immutable entries; your balance is the sum of those
                entries, derived on demand rather than stored as a figure that could drift or be edited.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                That same discipline shapes the rest of the experience — clearly-stated projected rates, visible fees,
                honest disclosures, and confirmations before anything irreversible happens.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/investment">
                  See how it works
                  <Icon.ArrowRight size={16} />
                </ButtonLink>
                <ButtonLink href="/plans" variant="outline">
                  Explore plans
                </ButtonLink>
              </div>
            </div>

            {/* Decorative animated ledger SVG */}
            <Reveal>
              <div className="relative mx-auto max-w-md">
                <div className="card p-6 sm:p-8">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium uppercase tracking-wide text-faint">Immutable ledger</span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-gain">
                      <span className="h-1.5 w-1.5 rounded-full bg-gain" />
                      reconciled
                    </span>
                  </div>
                  <div className="mt-5 space-y-3">
                    {[
                      { label: "Deposit · BTC", val: "+0.250000", tone: "text-gain" },
                      { label: "Exchange · BTC → USDT", val: "−0.100000", tone: "text-loss" },
                      { label: "Investment return", val: "+128.40", tone: "text-gain" },
                      { label: "Withdrawal · USDT", val: "−250.00", tone: "text-loss" },
                    ].map((row, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-lg border border-line-strong/10 bg-elevated/40 px-3.5 py-2.5"
                      >
                        <span className="text-sm text-muted">{row.label}</span>
                        <span className={`tabular text-sm font-medium ${row.tone}`}>{row.val}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-line-strong/10 pt-4">
                    <span className="text-sm font-medium text-ink">Derived balance</span>
                    <span className="tabular font-display text-lg font-semibold text-aurora">Σ entries</span>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="section border-t border-line-strong/8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Principles"
            title="What we hold ourselves to"
            lead="Six commitments that shape every screen in the product."
          />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((p, i) => {
              const Glyph = Icon[p.icon];
              return (
                <Reveal key={p.title} delay={i * 0.06}>
                  <div className="card h-full p-6">
                    <div className="mb-4 inline-grid h-12 w-12 place-items-center rounded-xl border border-brand/20 bg-brand/5 text-brand-soft">
                      <Glyph size={22} />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-ink">{p.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Values Q&A */}
      <section className="section border-t border-line-strong/8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            {VALUES.map((item, i) => (
              <Reveal key={item.k} delay={i * 0.08}>
                <div className="h-full">
                  <h3 className="font-display text-base font-semibold text-brand-soft">{item.k}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.v}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <div className="mt-12 rounded-2xl border border-line-strong/12 bg-elevated/40 p-6 sm:p-8">
              <h2 className="font-display text-lg font-semibold text-ink">A note on what this is</h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
                Meridian is a demonstration platform that showcases a complete, modern investment experience. It does not
                represent a licensed financial institution, and it makes no claims about assets under management, user
                numbers, awards, or partnerships. Figures shown throughout the site are illustrative. Nothing here is
                investment advice.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
