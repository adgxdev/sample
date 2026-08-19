import { NextResponse } from "next/server";
import { getMarketAssets } from "@/services/market";

/**
 * GET /api/market — market data proxy (PRD §63).
 * The browser calls this instead of hitting CoinGecko directly. Server-side
 * fetch + Next cache (see service) keeps us within provider rate limits.
 */
export const revalidate = 60;

export async function GET() {
  try {
    const assets = await getMarketAssets();
    const anyLive = assets.some((a) => a.live);
    return NextResponse.json(
      { ok: true, data: assets, live: anyLive, fetchedAt: new Date().toISOString() },
      { headers: { "Cache-Control": "s-maxage=60, stale-while-revalidate=120" } },
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to load market data right now." },
      { status: 503 },
    );
  }
}
