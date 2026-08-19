import type { EconomicEvent, MarketAsset } from "@/types";

/**
 * Static fallback market data. Live crypto prices are fetched from CoinGecko by
 * the market service; this data is used for forex/commodities (which CoinGecko
 * doesn't provide) and as a graceful fallback when live data is unavailable.
 * Values are clearly-labeled demo figures — see `live` flag on returned assets.
 */

export const MARKET_FALLBACK: MarketAsset[] = [
  { symbol: "BTC/USD", name: "Bitcoin", coingeckoId: "bitcoin", price: 59842.5, change24h: 0.0182, high24h: 60310, low24h: 58720, volume24h: 28_400_000_000, kind: "crypto", spark: genSpark(59842.5, 0.02) },
  { symbol: "ETH/USD", name: "Ethereum", coingeckoId: "ethereum", price: 3215.4, change24h: -0.0064, high24h: 3288, low24h: 3172, volume24h: 14_100_000_000, kind: "crypto", spark: genSpark(3215.4, -0.01) },
  { symbol: "SOL/USD", name: "Solana", coingeckoId: "solana", price: 148.2, change24h: 0.0326, high24h: 151.9, low24h: 142.3, volume24h: 3_800_000_000, kind: "crypto", spark: genSpark(148.2, 0.03) },
  { symbol: "XRP/USD", name: "XRP", coingeckoId: "ripple", price: 0.61, change24h: 0.0091, high24h: 0.63, low24h: 0.6, volume24h: 1_200_000_000, kind: "crypto", spark: genSpark(0.61, 0.01) },
  { symbol: "BNB/USD", name: "BNB", coingeckoId: "binancecoin", price: 542.1, change24h: 0.0047, high24h: 549, low24h: 536, volume24h: 1_600_000_000, kind: "crypto", spark: genSpark(542.1, 0.005) },
  { symbol: "LTC/USD", name: "Litecoin", coingeckoId: "litecoin", price: 72.4, change24h: -0.0113, high24h: 74.1, low24h: 71.6, volume24h: 410_000_000, kind: "crypto", spark: genSpark(72.4, -0.01) },
  { symbol: "EUR/USD", name: "Euro", price: 1.0894, change24h: 0.0012, high24h: 1.0912, low24h: 1.0871, kind: "forex", spark: genSpark(1.0894, 0.001) },
  { symbol: "GBP/USD", name: "British Pound", price: 1.2762, change24h: -0.0008, high24h: 1.2789, low24h: 1.2744, kind: "forex", spark: genSpark(1.2762, -0.001) },
  { symbol: "USD/JPY", name: "Japanese Yen", price: 147.32, change24h: 0.0021, high24h: 147.8, low24h: 146.9, kind: "forex", spark: genSpark(147.32, 0.002) },
  { symbol: "XAU/USD", name: "Gold", price: 2418.6, change24h: 0.0054, high24h: 2431, low24h: 2402, kind: "commodity", spark: genSpark(2418.6, 0.005) },
];

/** Deterministic-ish sparkline generator so charts look alive without randomness on every render. */
function genSpark(price: number, drift: number): number[] {
  const pts: number[] = [];
  let v = price * (1 - drift * 1.5);
  for (let i = 0; i < 24; i++) {
    const wobble = Math.sin(i * 0.7) * price * 0.006 + Math.cos(i * 1.3) * price * 0.004;
    v = v + (price - v) * 0.08 + wobble * 0.3;
    pts.push(Number(v.toFixed(price < 5 ? 4 : 2)));
  }
  pts.push(price);
  return pts;
}

/** The ticker set shown around the hero (PRD §8). */
export const TICKER_SYMBOLS = ["BTC/USD", "ETH/USD", "EUR/USD", "GBP/USD", "USD/JPY", "SOL/USD", "XRP/USD", "XAU/USD"];

/**
 * Economic calendar seed (PRD §34). In production this comes from a licensed
 * provider (e.g. a TradingView widget) via the backend — do not scrape or
 * redistribute in violation of terms. This is illustrative sample data.
 */
export function seedEconomicEvents(): EconomicEvent[] {
  const base = new Date();
  const at = (dayOffset: number, h: number, m: number) => {
    const d = new Date(base);
    d.setDate(d.getDate() + dayOffset);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  };
  return [
    { id: "ev1", time: at(0, 12, 30), country: "United States", currency: "USD", event: "CPI (YoY)", importance: "high", previous: "3.1%", forecast: "3.0%", actual: undefined },
    { id: "ev2", time: at(0, 14, 0), country: "United States", currency: "USD", event: "Fed Chair Speech", importance: "high", previous: "—", forecast: "—" },
    { id: "ev3", time: at(1, 9, 0), country: "United Kingdom", currency: "GBP", event: "GDP (QoQ)", importance: "medium", previous: "0.6%", forecast: "0.5%" },
    { id: "ev4", time: at(1, 12, 45), country: "Euro Area", currency: "EUR", event: "ECB Rate Decision", importance: "high", previous: "4.25%", forecast: "4.25%" },
    { id: "ev5", time: at(2, 1, 30), country: "Japan", currency: "JPY", event: "BoJ Policy Rate", importance: "medium", previous: "0.10%", forecast: "0.10%" },
    { id: "ev6", time: at(2, 12, 30), country: "United States", currency: "USD", event: "Initial Jobless Claims", importance: "low", previous: "232K", forecast: "235K" },
    { id: "ev7", time: at(3, 8, 0), country: "Germany", currency: "EUR", event: "ZEW Economic Sentiment", importance: "medium", previous: "41.8", forecast: "43.0" },
  ];
}
