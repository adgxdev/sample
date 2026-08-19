import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { Faq } from "@/components/marketing/Faq";
import { CtaBanner } from "@/components/marketing/CtaBanner";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers to common questions about Meridian — accounts, investing, deposits and withdrawals, security, and fees. Honest, including the risks.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="Support"
        title="Frequently asked questions"
        lead="Clear answers on how Meridian works — including how balances are derived and why returns are always projected, never guaranteed."
      />
      <Faq />
      <CtaBanner />
    </>
  );
}
