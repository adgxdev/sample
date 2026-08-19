"use client";

import { useState } from "react";
import { Reveal } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { SectionHeading } from "./SectionHeading";
import { TradingViewWidget } from "./TradingViewWidget";
import { Icon, type IconName } from "@/components/icons/Icon";

/**
 * Live multi-asset markets board (PRD §63). Meridian trades these markets on a
 * client's behalf, so the landing page shows each class with live TradingView
 * data. Every panel is clearly framed as third-party market data for
 * information only — never Meridian's own performance or a solicitation.
 *
 * Only the active tab's widget is mounted, so we load one third-party embed at
 * a time instead of five.
 */

type CategoryId = "stocks" | "crypto" | "forex" | "metals" | "etf";

interface Category {
  id: CategoryId;
  label: string;
  icon: IconName;
  blurb: string;
  widget: string;
  height: number;
  config: Record<string, unknown>;
}

const CATEGORIES: Category[] = [
  {
    id: "stocks",
    label: "Stocks & shares",
    icon: "Building",
    blurb:
      "Large-cap equities across sectors, sized by market capitalisation and coloured by daily change.",
    widget: "stock-heatmap",
    height: 520,
    config: {
      dataSource: "SPX500",
      blockSize: "market_cap_basic",
      blockColor: "change",
      grouping: "sector",
      locale: "en",
      hasTopBar: false,
      isDataSetEnabled: false,
      isZoomEnabled: true,
      hasSymbolTooltip: true,
      isMonoSize: false,
    },
  },
  {
    id: "crypto",
    label: "Digital assets",
    icon: "Coins",
    blurb: "The digital-asset market by capitalisation, updating live throughout the day.",
    widget: "crypto-coins-heatmap",
    height: 520,
    config: {
      dataSource: "Crypto",
      blockSize: "market_cap_calc",
      blockColor: "change",
      locale: "en",
      hasTopBar: false,
      isDataSetEnabled: false,
      isZoomEnabled: true,
      hasSymbolTooltip: true,
      isMonoSize: false,
    },
  },
  {
    id: "forex",
    label: "Forex",
    icon: "Repeat",
    blurb: "Live cross rates across the major currency pairs traded around the clock.",
    widget: "forex-cross-rates",
    height: 460,
    config: {
      currencies: ["EUR", "USD", "JPY", "GBP", "CHF", "AUD", "CAD", "CNY"],
      locale: "en",
    },
  },
  {
    id: "metals",
    label: "Gold & metals",
    icon: "Sparkles",
    blurb: "Gold, silver, platinum and palladium spot prices with an interactive history.",
    widget: "symbol-overview",
    height: 460,
    config: {
      symbols: [
        ["Gold", "OANDA:XAUUSD|12M"],
        ["Silver", "OANDA:XAGUSD|12M"],
        ["Platinum", "OANDA:XPTUSD|12M"],
        ["Palladium", "OANDA:XPDUSD|12M"],
      ],
      chartOnly: false,
      autosize: true,
      showVolume: false,
      showMA: false,
      hideDateRanges: false,
      scalePosition: "right",
      scaleMode: "Normal",
      fontSize: "10",
      valuesTracking: "1",
      changeMode: "price-and-percent",
      chartType: "area",
      lineWidth: 2,
      dateRanges: ["1d|1", "1m|30", "3m|60", "12m|1D", "60m|1W", "all|1M"],
    },
  },
  {
    id: "etf",
    label: "ETFs",
    icon: "Layers",
    blurb: "Exchange-traded funds grouped by asset class and sized by assets under management.",
    widget: "etf-heatmap",
    height: 520,
    config: {
      dataSource: "AllUSEtf",
      blockSize: "aum",
      blockColor: "change",
      grouping: "asset_class",
      locale: "en",
      hasTopBar: false,
      isDataSetEnabled: false,
      isZoomEnabled: true,
      hasSymbolTooltip: true,
      isMonoSize: false,
    },
  },
];

const TICKER_CONFIG = {
  symbols: [
    { proName: "FOREXCOM:SPXUSD", title: "S&P 500" },
    { proName: "FOREXCOM:NSXUSD", title: "Nasdaq 100" },
    { proName: "FX_IDC:EURUSD", title: "EUR/USD" },
    { proName: "BITSTAMP:BTCUSD", title: "Bitcoin" },
    { proName: "BITSTAMP:ETHUSD", title: "Ethereum" },
    { proName: "OANDA:XAUUSD", title: "Gold" },
  ],
  showSymbolLogo: true,
  displayMode: "adaptive",
  locale: "en",
};

export function MarketsBoard() {
  const [active, setActive] = useState<CategoryId>("stocks");
  const current = CATEGORIES.find((c) => c.id === active)!;

  return (
    <section id="markets" className="section relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Live markets"
          title="The markets we trade, in real time"
          lead="Meridian trades across stocks and shares, digital assets, forex, precious metals, and ETFs on your behalf. Here's a live look at each — powered by TradingView."
        />

        {/* Live ticker strip */}
        <Reveal className="mt-10">
          <div className="card overflow-hidden p-1.5">
            <TradingViewWidget
              widget="ticker-tape"
              config={TICKER_CONFIG}
              height={46}
              title="Live ticker of major indices, currencies, Bitcoin, Ethereum and gold"
            />
          </div>
        </Reveal>

        {/* Category switcher */}
        <Reveal delay={0.05} className="mt-8 flex justify-center">
          <div className="max-w-full overflow-x-auto no-scrollbar">
            <Tabs
              items={CATEGORIES.map((c) => ({
                value: c.id,
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    {(() => {
                      const Glyph = Icon[c.icon];
                      return <Glyph size={15} />;
                    })()}
                    {c.label}
                  </span>
                ),
              }))}
              value={active}
              onChange={(v) => setActive(v as CategoryId)}
              layoutId="markets-tab"
            />
          </div>
        </Reveal>

        {/* Active market panel */}
        <Reveal delay={0.1} className="mt-6">
          <div className="card overflow-hidden p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-brand/20 bg-brand/5 text-brand-soft">
                  {(() => {
                    const Glyph = Icon[current.icon];
                    return <Glyph size={19} />;
                  })()}
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-ink">{current.label}</h3>
                  <p className="mt-0.5 max-w-lg text-sm text-muted">{current.blurb}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line-strong/15 bg-elevated/60 px-2.5 py-1 text-[11px] font-medium text-faint">
                <span className="flex h-1.5 w-1.5 items-center justify-center">
                  <span className="absolute h-1.5 w-1.5 animate-ping rounded-full bg-gain/70" />
                  <span className="h-1.5 w-1.5 rounded-full bg-gain" />
                </span>
                Live · TradingView
              </span>
            </div>

            <TradingViewWidget
              key={current.id}
              widget={current.widget}
              config={current.config}
              height={current.height}
              title={`Live ${current.label} market data from TradingView`}
            />
          </div>
        </Reveal>

        <p className="mx-auto mt-5 max-w-2xl text-center text-xs leading-relaxed text-faint">
          Market data is provided by TradingView for information only. It is not investment advice,
          a recommendation, or an offer to buy or sell any asset. Meridian manages trading on your
          behalf under the plan you choose; projected returns are illustrative and not guaranteed,
          and your capital is at risk.
        </p>
      </div>
    </section>
  );
}
