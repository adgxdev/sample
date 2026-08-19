import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { LegalDoc } from "@/components/marketing/LegalDoc";
import { TERMS_SECTIONS, LEGAL_UPDATED } from "@/data/legal";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that govern your use of the Meridian platform. Placeholder language for a demonstration product — not legal advice.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms of Service" lead="The ground rules for using Meridian. This is placeholder language for a demo build and is not legal advice." />
      <LegalDoc
        sections={TERMS_SECTIONS}
        updatedAt={LEGAL_UPDATED}
        intro="Please read these terms carefully. They describe how the Service works, your responsibilities, and important limitations — including that projected returns are never guaranteed."
      />
    </>
  );
}
