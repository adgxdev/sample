import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { ContactForm } from "@/components/marketing/ContactForm";
import { Reveal } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/icons/Icon";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the Meridian team. Questions about accounts, investing, deposits, withdrawals, or security — we're here to help.",
  alternates: { canonical: "/contact" },
};

const CHANNELS: { icon: IconName; title: string; body: string; detail: string }[] = [
  { icon: "Mail", title: "Email support", body: "For account and platform questions.", detail: SITE.email },
  { icon: "Support", title: "Help center", body: "Browse answers to common questions.", detail: "See the FAQ" },
  { icon: "ShieldLock", title: "Security reports", body: "Report a vulnerability responsibly.", detail: "security@meridian.example" },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="We'd love to hear from you"
        lead="Send a message and our team will get back to you. For urgent account issues, signed-in users can also open a support ticket from the dashboard."
      />

      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
            {/* channels */}
            <div className="space-y-4">
              {CHANNELS.map((c, i) => {
                const Glyph = Icon[c.icon];
                return (
                  <Reveal key={c.title} delay={i * 0.06}>
                    <div className="card flex items-start gap-4 p-5">
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-soft">
                        <Glyph size={20} />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-sm font-semibold text-ink">{c.title}</h2>
                        <p className="mt-0.5 text-sm text-muted">{c.body}</p>
                        <p className="mt-1.5 text-sm font-medium text-brand-soft">{c.detail}</p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
              <Reveal delay={0.2}>
                <div className="rounded-2xl border border-line-strong/12 bg-elevated/40 p-5">
                  <p className="text-sm leading-relaxed text-muted">
                    This is a demonstration build. Contact details are illustrative and messages sent here are not
                    transmitted anywhere.
                  </p>
                </div>
              </Reveal>
            </div>

            {/* form */}
            <Reveal delay={0.1}>
              <ContactForm />
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
