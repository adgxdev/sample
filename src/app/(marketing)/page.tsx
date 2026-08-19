import type { Metadata } from "next";
import { Hero } from "@/components/marketing/Hero";
import { MarketTicker } from "@/components/marketing/MarketTicker";
import { WhatWeDo } from "@/components/marketing/WhatWeDo";
import { Features } from "@/components/marketing/Features";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { MarketsBoard } from "@/components/marketing/MarketsBoard";
import { PortfolioShowcase } from "@/components/marketing/PortfolioShowcase";
import { PlansPreview } from "@/components/marketing/PlansPreview";
import { Security } from "@/components/marketing/Security";
import { Faq } from "@/components/marketing/Faq";
import { CtaBanner } from "@/components/marketing/CtaBanner";
import { ActivityFeed } from "@/components/marketing/ActivityFeed";

export const metadata: Metadata = {
  title: "Meridian — Invest smarter. Build for the future.",
  description:
    "A managed investment platform: deposit, choose a plan, and let Meridian trade stocks, digital assets, forex, precious metals, and ETFs on your behalf. Balances are ledger-based; figures shown are illustrative, not guarantees.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <MarketTicker />
      <WhatWeDo />
      <Features />
      <HowItWorks />
      <MarketsBoard />
      <PortfolioShowcase />
      <PlansPreview />
      <Security />
      <Faq limit={6} />
      <CtaBanner />
      <ActivityFeed />
    </>
  );
}
