import { NextResponse } from "next/server";
import {
  buildInitialAccount,
  dashboardMetrics,
  portfolioSeries,
  walletBalances,
} from "@/services/account";

/**
 * GET /api/dashboard — dashboard snapshot (PRD §61).
 *
 * In a real app this would read the authenticated user's ledger. Here it
 * derives every metric from the seed ledger so the response demonstrates that
 * no figure is hard-coded: change the seed transactions and these numbers move.
 */
export async function GET() {
  const state = buildInitialAccount();
  return NextResponse.json({
    ok: true,
    data: {
      metrics: dashboardMetrics(state),
      wallet: walletBalances(state),
      series: portfolioSeries(state, 90),
    },
  });
}
