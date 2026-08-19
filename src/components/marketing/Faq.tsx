"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Reveal } from "@/components/ui/Card";
import { Accordion } from "@/components/ui/Accordion";
import { SectionHeading } from "./SectionHeading";
import { FAQS, type FaqItem } from "@/data/faq";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

type Category = FaqItem["category"];

/**
 * Landing FAQ. Shows a curated subset with a category filter and links out to
 * the full /faq page. Content lives in data/faq.ts so it stays in sync.
 */
export function Faq({ limit }: { limit?: number }) {
  const categories = useMemo(() => {
    const seen: Category[] = [];
    for (const f of FAQS) if (!seen.includes(f.category)) seen.push(f.category);
    return seen;
  }, []);

  const [active, setActive] = useState<Category | "All">("All");

  const items = useMemo(() => {
    const filtered = active === "All" ? FAQS : FAQS.filter((f) => f.category === active);
    return (limit ? filtered.slice(0, limit) : filtered).map((f, i) => ({
      id: `${f.category}-${i}-${f.q}`,
      heading: f.q,
      content: f.a,
    }));
  }, [active, limit]);

  return (
    <section id="faq" className="section relative">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="FAQ"
          title="Questions, answered honestly"
          lead="No hype — clear answers on how Meridian works, including the risks."
        />

        <Reveal className="mt-10">
          <div className="mb-6 flex flex-wrap justify-center gap-2">
            <FilterChip label="All" active={active === "All"} onClick={() => setActive("All")} />
            {categories.map((c) => (
              <FilterChip key={c} label={c} active={active === c} onClick={() => setActive(c)} />
            ))}
          </div>

          <Accordion items={items} />

          <p className="mt-8 text-center text-sm text-muted">
            Still curious?{" "}
            <Link href="/faq" className="focus-ring rounded font-medium text-brand-soft underline-offset-4 hover:underline">
              Read the full FAQ
            </Link>{" "}
            or{" "}
            <Link href="/contact" className="focus-ring rounded font-medium text-brand-soft underline-offset-4 hover:underline">
              contact support
              <Icon.ArrowUpRight size={13} className="ml-0.5 inline align-[-1px]" />
            </Link>
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "focus-ring rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
        active
          ? "border-brand/40 bg-brand/10 text-brand-soft"
          : "border-line-strong/15 text-muted hover:border-line-strong/30 hover:text-ink",
      )}
    >
      {label}
    </button>
  );
}
