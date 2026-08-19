import { NextResponse } from "next/server";
import { createQuote } from "@/lib/quote";
import { currentRates } from "@/services/account";
import type { AssetSymbol } from "@/types";

/**
 * POST /api/exchange/quote — server-side quote (PRD §20).
 * All exchange math happens server-side; the client cannot fabricate a rate.
 */
export async function POST(req: Request) {
  let body: { from?: string; to?: string; fromAmount?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const { from, to, fromAmount } = body;
  if (!from || !to || !fromAmount || fromAmount <= 0) {
    return NextResponse.json({ ok: false, error: "Provide from, to and a positive amount." }, { status: 400 });
  }
  if (from === to) {
    return NextResponse.json({ ok: false, error: "Choose two different assets." }, { status: 400 });
  }

  try {
    const quote = createQuote({
      from: from as AssetSymbol,
      to: to as AssetSymbol,
      fromAmount,
      ratesUsd: currentRates(),
    });
    return NextResponse.json({ ok: true, data: quote });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Unable to quote this pair." },
      { status: 400 },
    );
  }
}
