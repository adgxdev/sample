import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { MarketExplorer } from "@/components/marketing/MarketExplorer";
import { CtaBanner } from "@/components/marketing/CtaBanner";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { Reveal } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/icons/Icon";
import { seedEconomicEvents } from "@/data/market";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = {
  title: "Markets",
  description:
    "Track live crypto prices alongside indicative forex and commodity rates. Prices update automatically, with a clear label whenever data is illustrative.",
  alternates: { canonical: "/markets" },
};

const IMPORTANCE_TONE = { high: "loss", medium: "pending", low: "neutral" } as const;

export default function MarketsPage() {
  const events = seedEconomicEvents();

  return (
    <>
      <PageHero
        eyebrow="Markets"
        title="Markets at a glance"
        lead="Live crypto prices from a public provider, alongside indicative forex and commodity rates. Everything is clearly labelled so you always know what you're looking at."
      />

      {/* Explorer */}
      <section className="pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MarketExplorer />
        </div>
      </section>

      {/* Economic calendar */}
      <section className="section border-t border-line-strong/8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="left"
            eyebrow="Economic calendar"
            title="Upcoming events to watch"
            lead="A sample of scheduled macro releases. In production this comes from a licensed data provider — the entries below are illustrative."
          />

          <Reveal className="mt-8">
            <div className="card overflow-hidden p-0">
              <ul className="divide-y divide-line-strong/8">
                {events.map((ev) => (
                  <li key={ev.id} className="flex items-center gap-4 px-5 py-4">
                    <div className="hidden w-36 shrink-0 sm:block">
                      <p className="text-xs font-medium text-ink">{formatDateTime(ev.time)}</p>
                    </div>
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-elevated text-xs font-bold text-muted ring-1 ring-inset ring-line-strong/12">
                      {ev.currency}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-ink">{ev.event}</p>
                        <Badge tone={IMPORTANCE_TONE[ev.importance]}>{ev.importance}</Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-faint sm:hidden">{formatDateTime(ev.time)}</p>
                      <p className="truncate text-xs text-faint">{ev.country}</p>
                    </div>
                    <div className="hidden shrink-0 gap-6 text-right sm:flex">
                      <div>
                        <p className="text-[11px] uppercase tracking-wide text-faint">Prev</p>
                        <p className="tabular text-sm text-muted">{ev.previous ?? "—"}</p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-wide text-faint">Forecast</p>
                        <p className="tabular text-sm text-ink">{ev.forecast ?? "—"}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Data disclosure */}
      <section className="pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex items-start gap-3 rounded-2xl border border-line-strong/12 bg-elevated/40 p-5">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand/10 text-brand-soft">
                <Icon.Info size={14} />
              </span>
              <p className="text-sm leading-relaxed text-muted">
                Crypto prices are fetched server-side from a public market API and cached briefly to respect rate limits.
                Forex, commodity, and economic-calendar figures are illustrative demo values and should not be relied upon
                for trading decisions. Nothing here is investment advice.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
