import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { LegalDoc } from "@/components/marketing/LegalDoc";
import { RISK_SECTIONS, LEGAL_UPDATED } from "@/data/legal";

export const metadata: Metadata = {
  title: "Risk Disclosure",
  description: "Investing involves risk, including possible loss of principal. Projected returns shown across Meridian are illustrative and never guaranteed.",
  alternates: { canonical: "/risk-disclosure" },
};

export default function RiskDisclosurePage() {
  return (
    <>
      <PageHero
        eyebrow="Important"
        title="Risk Disclosure"
        lead="Read this before you invest. Capital is at risk and projected returns are never guaranteed."
      />
      <div className="mx-auto -mt-2 mb-2 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-2xl border border-loss/25 bg-loss/5 p-5 lg:ml-[280px] lg:max-w-none">
          <p className="text-sm font-medium leading-relaxed text-loss">
            Investing involves risk, including the possible loss of principal. You should not invest funds you cannot
            afford to lose. All figures shown across this site are illustrative and are not guarantees of future
            performance.
          </p>
        </div>
      </div>
      <LegalDoc sections={RISK_SECTIONS} updatedAt={LEGAL_UPDATED} />
    </>
  );
}
