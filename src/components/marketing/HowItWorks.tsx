"use client";

import { Reveal } from "@/components/ui/Card";
import { SectionHeading } from "./SectionHeading";
import { Icon, type IconName } from "@/components/icons/Icon";

const STEPS: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "User",
    title: "Create your account",
    body: "Sign up in minutes and complete a simple verification. Your workspace is ready immediately.",
  },
  {
    icon: "Deposit",
    title: "Fund in crypto",
    body: "Deposit supported assets to a unique address. We confirm on-chain and credit your wallet via ledger entries.",
  },
  {
    icon: "Plans",
    title: "Choose a plan",
    body: "Pick a plan that fits your goals and review its projected rate, duration, and fees. From there, we trade the markets on your behalf.",
  },
  {
    icon: "Chart",
    title: "Track and grow",
    body: "Watch your portfolio update from real activity across markets, and withdraw when your plan matures.",
  },
];

export function HowItWorks() {
  return (
    <section className="section relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How it works"
          title="From sign-up to portfolio in four steps"
          lead="A deliberately simple path — no jargon, no hidden mechanics."
        />

        <div className="relative mt-16">
          {/* connecting line (desktop) */}
          <div className="pointer-events-none absolute left-0 right-0 top-7 hidden lg:block">
            <svg width="100%" height="4" viewBox="0 0 1000 4" preserveAspectRatio="none">
              <defs>
                <linearGradient id="steps-line" x1="0" y1="0" x2="1000" y2="0" gradientUnits="userSpaceOnUse">
                  <stop stopColor="rgb(var(--c-brand-teal))" />
                  <stop offset="0.5" stopColor="rgb(var(--c-brand))" />
                  <stop offset="1" stopColor="rgb(var(--c-brand-violet))" />
                </linearGradient>
              </defs>
              <line x1="90" y1="2" x2="910" y2="2" stroke="url(#steps-line)" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" opacity="0.5" />
            </svg>
          </div>

          <ol className="grid gap-8 lg:grid-cols-4">
            {STEPS.map((step, i) => {
              const Glyph = Icon[step.icon];
              return (
                <Reveal key={step.title} delay={i * 0.1}>
                  <li className="relative flex flex-col items-center text-center lg:items-start lg:text-left">
                    <div className="relative z-10 grid h-14 w-14 place-items-center rounded-2xl border border-line-strong/12 bg-elevated text-brand-soft shadow-lg">
                      <Glyph size={24} />
                      <span className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-brand text-xs font-bold text-white shadow-md">
                        {i + 1}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg font-semibold text-ink">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
                  </li>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
