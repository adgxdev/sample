import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { LegalDoc } from "@/components/marketing/LegalDoc";
import { PRIVACY_SECTIONS, LEGAL_UPDATED } from "@/data/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Meridian would collect, use, and protect your information. Placeholder language for a demonstration product — not legal advice.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" lead="What information a platform like Meridian collects, and how it is used and protected." />
      <LegalDoc
        sections={PRIVACY_SECTIONS}
        updatedAt={LEGAL_UPDATED}
        intro="Your privacy matters. This policy outlines the information the Service handles and the choices available to you. It is placeholder language for a demo build."
      />
    </>
  );
}
