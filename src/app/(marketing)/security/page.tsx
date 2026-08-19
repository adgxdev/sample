import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { Security } from "@/components/marketing/Security";
import { CtaBanner } from "@/components/marketing/CtaBanner";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { Reveal } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/icons/Icon";

export const metadata: Metadata = {
  title: "Security",
  description:
    "How Meridian protects accounts and funds — two-factor authentication, ledger-verified balances, address validation, and withdrawal safeguards built into every flow.",
  alternates: { canonical: "/security" },
};

const PRACTICES: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "Lock",
    title: "Encryption in transit",
    body: "Traffic between your browser and the platform is encrypted. Sensitive actions require re-authentication.",
  },
  {
    icon: "ShieldLock",
    title: "Two-factor authentication",
    body: "Enable 2FA to require a second factor at sign-in and before withdrawals — you decide when it's enforced.",
  },
  {
    icon: "Scale",
    title: "Immutable ledger",
    body: "Every balance is derived by summing an append-only ledger. Figures reconcile to a verifiable record rather than a number we can quietly edit.",
  },
  {
    icon: "Wallet",
    title: "Withdrawal address checks",
    body: "Destination addresses are validated against the selected network's format before a withdrawal can be submitted.",
  },
  {
    icon: "Bell",
    title: "Activity notifications",
    body: "Security-relevant events — sign-ins, withdrawal requests, and profile changes — surface as notifications you can review.",
  },
  {
    icon: "User",
    title: "You stay in control",
    body: "Review sessions, manage 2FA, and update credentials from your profile. Clear confirmations guard every sensitive step.",
  },
];

const DISCLOSURE_STEPS = [
  "Email a detailed report to security@meridian.example, including steps to reproduce.",
  "Give us a reasonable window to investigate and remediate before any public disclosure.",
  "Avoid privacy violations, data destruction, and service disruption while testing.",
];

export default function SecurityPage() {
  return (
    <>
      <PageHero
        eyebrow="Security"
        title="Security you can reason about"
        lead="Protection isn't a marketing checkbox here — it's wired through authentication, balances, and withdrawals. Here's how, in plain terms."
      />

      {/* Reuse the animated shield + pillars section */}
      <Security />

      {/* Practices grid */}
      <section className="section border-t border-line-strong/8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Practices"
            title="Safeguards built into the core flows"
            lead="Each of these is part of how the product works day to day — not an add-on."
          />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRACTICES.map((p, i) => {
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

      {/* Responsible disclosure + honesty note */}
      <section className="section border-t border-line-strong/8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            <Reveal>
              <div className="card h-full p-6 sm:p-8">
                <div className="mb-4 inline-grid h-12 w-12 place-items-center rounded-xl bg-brand/10 text-brand-soft">
                  <Icon.Shield size={22} />
                </div>
                <h2 className="font-display text-xl font-semibold text-ink">Responsible disclosure</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Found a vulnerability? We appreciate reports made in good faith and will work with you to resolve issues
                  quickly.
                </p>
                <ol className="mt-5 space-y-3">
                  {DISCLOSURE_STEPS.map((step, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand/15 text-xs font-bold text-brand-soft">
                        {i + 1}
                      </span>
                      <span className="text-sm leading-relaxed text-muted">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="card h-full border-pending/25 bg-pending/[0.04] p-6 sm:p-8">
                <div className="mb-4 inline-grid h-12 w-12 place-items-center rounded-xl bg-pending/10 text-pending">
                  <Icon.Info size={22} />
                </div>
                <h2 className="font-display text-xl font-semibold text-ink">An honest note</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Meridian is a demonstration platform. This page describes security capabilities the product is designed
                  around — it does not claim certifications, audits, or regulatory status. We don&apos;t invent trust
                  signals we haven&apos;t earned.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Investing always carries risk, including the possible loss of principal. Security controls protect your
                  account; they do not protect against market losses.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
