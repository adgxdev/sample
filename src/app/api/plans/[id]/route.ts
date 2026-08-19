import { NextResponse } from "next/server";
import { getPlan } from "@/data/plans";

/** GET /api/plans/:id — single plan detail (PRD §61). */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const plan = getPlan(params.id);
  if (!plan) {
    return NextResponse.json({ ok: false, error: "Plan not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, data: plan });
}
