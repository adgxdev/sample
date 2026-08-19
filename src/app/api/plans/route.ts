import { NextResponse } from "next/server";
import { PLANS } from "@/data/plans";

/**
 * GET /api/plans — investment plans (PRD §11, §61).
 * Plans come from the data layer (a stand-in for the database), never
 * hard-coded in components. Only active plans are exposed publicly.
 */
export async function GET() {
  const activePlans = PLANS.filter((p) => p.status === "active");
  return NextResponse.json({ ok: true, data: activePlans });
}
