import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Card";
import { cn } from "@/lib/cn";

/**
 * Interior page hero. Lighter than the landing Hero — an eyebrow, title, and
 * lead used to open the marketing + legal pages so the whole site shares one
 * opening rhythm. The ambient aurora + grid mesh come from the shared
 * <MarketingBackdrop> in the layout, so this hero stays transparent and blends
 * seamlessly with the top gradient instead of painting its own clipped copy.
 */
export function PageHero({
  eyebrow,
  title,
  lead,
  children,
  align = "center",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <section className={cn("relative pb-8 pt-28 sm:pt-32 lg:pt-36", className)}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className={cn("max-w-3xl", align === "center" ? "mx-auto text-center" : "text-left")}>
          {eyebrow ? (
            <Reveal>
              <span className="inline-block rounded-full border border-brand/20 bg-brand/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-soft">
                {eyebrow}
              </span>
            </Reveal>
          ) : null}
          <Reveal delay={0.05}>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
              {title}
            </h1>
          </Reveal>
          {lead ? (
            <Reveal delay={0.1}>
              <p className={cn("mt-5 text-lg leading-relaxed text-muted", align === "center" && "mx-auto max-w-2xl")}>
                {lead}
              </p>
            </Reveal>
          ) : null}
          {children ? (
            <Reveal delay={0.15}>
              <div className="mt-8">{children}</div>
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}
