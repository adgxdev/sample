import type { MarketAsset } from "@/types";
import { MARKET_FALLBACK } from "@/data/market";

/**
 * Market data service (PRD §8, §35, §63).
 *
 * Architecture: the browser calls our own `/api/market` route, which fetches
 * from CoinGecko server-side and caches it. We never call the third-party API
 * from every user's browser directly. Forex/commodity values use clearly
 * labeled demo data (CoinGecko doesn't provide them on the free tier).
 *
 * "Do not fabricate prices" (PRD §8): crypto prices come from the live provider
 * when available; when unavailable we fall back to the last-known static set and
 * mark it `live: false` so the UI can disclose it.
 */

const COINGECKO_BASE = process.env.NEXT_PUBLIC_COINGECKO_BASE || "https://api.coingecko.com/api/v3";
const LIVE_ENABLED = (process.env.NEXT_PUBLIC_ENABLE_LIVE_MARKET ?? "true") !== "false";

const CRYPTO_IDS = MARKET_FALLBACK.filter((m) => m.kind === "crypto" && m.coingeckoId).map(
  (m) => m.coingeckoId as string,
);

interface CoinGeckoMarket {
  id: string;
  current_price: number;
  price_change_percentage_24h: number | null;
  high_24h: number | null;
  low_24h: number | null;
  total_volume: number | null;
  sparkline_in_7d?: { price: number[] };
}

/**
 * Fetch live crypto markets from CoinGecko (server-side). Returns null on any
 * failure so callers can fall back gracefully.
 */
export async function fetchLiveCrypto(): Promise<MarketAsset[] | null> {
  if (!LIVE_ENABLED) return null;
  try {
    const url =
      `${COINGECKO_BASE}/coins/markets?vs_currency=usd` +
      `&ids=${CRYPTO_IDS.join(",")}` +
      `&order=market_cap_desc&per_page=50&page=1&sparkline=true&price_change_percentage=24h`;

    const res = await fetch(url, {
      headers: { accept: "application/json" },
      // Cache at the edge/server for 60s to respect rate limits (PRD §63).
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as CoinGeckoMarket[];
    if (!Array.isArray(data) || data.length === 0) return null;

    const byId = new Map(data.map((d) => [d.id, d]));
    return MARKET_FALLBACK.map((base) => {
      if (base.kind !== "crypto" || !base.coingeckoId) return base;
      const live = byId.get(base.coingeckoId);
      if (!live) return { ...base, live: false };
      const spark = live.sparkline_in_7d?.price;
      return {
        ...base,
        price: live.current_price ?? base.price,
        change24h: (live.price_change_percentage_24h ?? 0) / 100,
        high24h: live.high_24h ?? base.high24h,
        low24h: live.low_24h ?? base.low24h,
        volume24h: live.total_volume ?? base.volume24h,
        // Downsample sparkline to ~24 points for a light mini-chart.
        spark: spark && spark.length ? downsample(spark, 24) : base.spark,
        live: true,
      };
    });
  } catch {
    return null;
  }
}

/**
 * Public accessor used by the API route: live crypto merged with static
 * forex/commodities, or the full fallback set if live is unavailable.
 */
export async function getMarketAssets(): Promise<MarketAsset[]> {
  const live = await fetchLiveCrypto();
  if (live) return live;
  return MARKET_FALLBACK.map((m) => ({ ...m, live: false }));
}

function downsample(arr: number[], target: number): number[] {
  if (arr.length <= target) return arr;
  const step = arr.length / target;
  const out: number[] = [];
  for (let i = 0; i < target; i++) out.push(arr[Math.floor(i * step)]);
  out.push(arr[arr.length - 1]);
  return out;
}
