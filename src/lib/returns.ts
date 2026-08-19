/**
 * Investment return engine (PRD §44) and pre-trade validation (PRD §12, §13, §85).
 *
 * All investment math lives here — never in React components. The engine
 * supports fixed, percentage, periodic, and at-maturity return models and is
 * deterministic so it can be unit tested and reproduced on a real backend.
 */

import type { InvestmentPlan, ReturnFrequency } from "@/types";
import { roundCents } from "@/lib/format";

export interface ProjectionInput {
  principal: number;
  plan: Pick<
    InvestmentPlan,
    "returnType" | "projectedRate" | "returnFrequency" | "durationDays" | "feeRate"
  >;
}

export interface Projection {
  principal: number;
  fees: number;
  /** Projected return over the full duration (not guaranteed). */
  projectedReturn: number;
  /** principal + projectedReturn − fees. */
  estimatedTotal: number;
  /** Number of return-crediting periods over the duration. */
  periods: number;
  perPeriodReturn: number;
}

function periodsForFrequency(frequency: ReturnFrequency, durationDays: number): number {
  switch (frequency) {
    case "Daily":
      return Math.max(1, Math.round(durationDays));
    case "Weekly":
      return Math.max(1, Math.round(durationDays / 7));
    case "Monthly":
      return Math.max(1, Math.round(durationDays / 30));
    case "At Maturity":
    default:
      return 1;
  }
}

/**
 * Compute a projected outcome for a candidate investment. This is a PROJECTION,
 * explicitly not a guarantee (PRD §3). The backend is the source of truth; this
 * mirror exists so the UI can preview the same figures the server will confirm.
 */
export function projectReturn({ principal, plan }: ProjectionInput): Projection {
  const p = Math.max(0, principal);
  const fees = roundCents(p * plan.feeRate);

  let projectedReturn = 0;
  const periods = periodsForFrequency(plan.returnFrequency, plan.durationDays);

  switch (plan.returnType) {
    case "fixed":
      // projectedRate is a flat fraction of principal over the whole term.
      projectedReturn = p * plan.projectedRate;
      break;
    case "percentage":
      // projectedRate applied once over the term.
      projectedReturn = p * plan.projectedRate;
      break;
    case "periodic":
      // projectedRate is the per-period rate; compounded across periods.
      projectedReturn = p * (Math.pow(1 + plan.projectedRate, periods) - 1);
      break;
    case "variable":
      // Illustrative midpoint for variable strategies over the term.
      projectedReturn = p * plan.projectedRate;
      break;
  }

  projectedReturn = roundCents(projectedReturn);
  const perPeriodReturn = roundCents(projectedReturn / periods);
  const estimatedTotal = roundCents(p + projectedReturn - fees);

  return { principal: roundCents(p), fees, projectedReturn, estimatedTotal, periods, perPeriodReturn };
}

export type InvestmentValidationCode =
  | "OK"
  | "BELOW_MINIMUM"
  | "ABOVE_MAXIMUM"
  | "INSUFFICIENT_BALANCE"
  | "PLAN_UNAVAILABLE"
  | "INVALID_AMOUNT";

export interface ValidationResult {
  ok: boolean;
  code: InvestmentValidationCode;
  message: string;
}

/**
 * Server-authoritative style validation (PRD §12/§13/§85). The UI calls this to
 * give instant feedback, but the real create-investment path re-runs it on the
 * server and never trusts the client (PRD §60).
 */
export function validateInvestment(params: {
  amount: number;
  availableBalanceUsd: number;
  plan: Pick<InvestmentPlan, "minInvestment" | "maxInvestment" | "status" | "name">;
}): ValidationResult {
  const { amount, availableBalanceUsd, plan } = params;

  if (plan.status !== "active") {
    return { ok: false, code: "PLAN_UNAVAILABLE", message: `The ${plan.name} plan is not currently accepting investments.` };
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, code: "INVALID_AMOUNT", message: "Enter a valid investment amount." };
  }
  if (amount < plan.minInvestment) {
    return {
      ok: false,
      code: "BELOW_MINIMUM",
      message: `Minimum investment for this plan is $${plan.minInvestment.toLocaleString()}.`,
    };
  }
  if (plan.maxInvestment !== null && amount > plan.maxInvestment) {
    return {
      ok: false,
      code: "ABOVE_MAXIMUM",
      message: `Maximum investment for this plan is $${plan.maxInvestment.toLocaleString()}.`,
    };
  }
  if (amount > availableBalanceUsd) {
    return {
      ok: false,
      code: "INSUFFICIENT_BALANCE",
      message: "This exceeds your available balance. Add funds or lower the amount.",
    };
  }
  return { ok: true, code: "OK", message: "Ready to invest." };
}

/** Maturity progress as a fraction 0..1 given start/maturity/now. */
export function maturityProgress(startISO: string, maturityISO: string, now = Date.now()): number {
  const start = new Date(startISO).getTime();
  const end = new Date(maturityISO).getTime();
  if (end <= start) return 1;
  return Math.min(1, Math.max(0, (now - start) / (end - start)));
}

export function daysRemaining(maturityISO: string, now = Date.now()): number {
  const end = new Date(maturityISO).getTime();
  return Math.max(0, Math.ceil((end - now) / 86_400_000));
}
