import type { Asset, InvestmentPlan } from "@/types";

/**
 * Supported assets (PRD §19). Networks are explicit — USDT-TRC20 must never be
 * confused with USDT-ERC20 (PRD §65).
 */
export const ASSETS: Asset[] = [
  { symbol: "USD", name: "US Dollar", kind: "fiat", decimals: 2 },
  { symbol: "BTC", name: "Bitcoin", kind: "crypto", decimals: 8, networks: ["Bitcoin"] },
  { symbol: "ETH", name: "Ethereum", kind: "crypto", decimals: 18, networks: ["ERC-20"] },
  { symbol: "USDT", name: "Tether", kind: "stablecoin", decimals: 6, networks: ["TRC-20", "ERC-20"] },
  { symbol: "USDC", name: "USD Coin", kind: "stablecoin", decimals: 6, networks: ["ERC-20"] },
  { symbol: "SOL", name: "Solana", kind: "crypto", decimals: 9, networks: ["Solana"] },
  { symbol: "XRP", name: "XRP", kind: "crypto", decimals: 6, networks: ["XRP Ledger"] },
  { symbol: "BNB", name: "BNB", kind: "crypto", decimals: 18, networks: ["BEP-20"] },
  { symbol: "TRX", name: "TRON", kind: "crypto", decimals: 6, networks: ["TRC-20"] },
  { symbol: "LTC", name: "Litecoin", kind: "crypto", decimals: 8, networks: ["Litecoin"] },
];

export function getAsset(symbol: string): Asset | undefined {
  return ASSETS.find((a) => a.symbol === symbol);
}

/**
 * Investment plans. In production these are stored in the database and managed
 * from the admin panel (PRD §48) — rates are configurable and NOT hard-coded in
 * components. The values below are illustrative demo configuration only; the
 * PRD is explicit that production rates require legal/financial validation
 * (PRD §11). Returns are projected, not guaranteed (PRD §3).
 */
export const PLANS: InvestmentPlan[] = [
  {
    id: "plan_beginners",
    name: "Beginners",
    tagline: "For investors getting started",
    description:
      "A short-duration, lower-commitment plan designed to help new investors learn how the platform works with a modest allocation.",
    riskLevel: "Moderate",
    returnType: "periodic",
    projectedRate: 0.0045, // per-period (daily) — illustrative
    returnFrequency: "Daily",
    durationDays: 7,
    minInvestment: 100,
    maxInvestment: 2_999,
    lockPeriodDays: 7,
    feeRate: 0.01,
    earlyWithdrawal: "not-allowed",
    eligibility: "All verified users",
    status: "active",
    disclosure:
      "Projected returns are illustrative and not guaranteed. Capital is at risk. Funds are locked for the full 7-day term.",
    highlights: ["Low entry point", "Short 7-day term", "Daily projected accrual"],
  },
  {
    id: "plan_classic",
    name: "Classic",
    tagline: "For experienced individual investors",
    description:
      "A balanced medium-term plan for investors comfortable with market exposure over a monthly horizon.",
    riskLevel: "Balanced",
    returnType: "periodic",
    projectedRate: 0.0052,
    returnFrequency: "Daily",
    durationDays: 30,
    minInvestment: 3_000,
    maxInvestment: 24_999,
    lockPeriodDays: 30,
    feeRate: 0.0125,
    earlyWithdrawal: "penalty",
    earlyWithdrawalPenaltyRate: 0.05,
    eligibility: "All verified users",
    status: "active",
    disclosure:
      "Projected returns are illustrative and not guaranteed. Early withdrawal incurs a 5% penalty on principal.",
    highlights: ["30-day horizon", "Daily projected accrual", "Early exit with penalty"],
  },
  {
    id: "plan_advanced",
    name: "Advanced",
    tagline: "For higher-value portfolios",
    description:
      "A growth-oriented plan for larger allocations seeking higher projected returns over a quarter, with correspondingly higher risk.",
    riskLevel: "Growth",
    returnType: "periodic",
    projectedRate: 0.0061,
    returnFrequency: "Daily",
    durationDays: 90,
    minInvestment: 25_000,
    maxInvestment: 149_999,
    lockPeriodDays: 45,
    feeRate: 0.015,
    earlyWithdrawal: "penalty",
    earlyWithdrawalPenaltyRate: 0.07,
    eligibility: "Verified users with completed risk profile",
    status: "active",
    disclosure:
      "Higher projected returns carry higher risk. Values can fall as well as rise. Returns are not guaranteed.",
    highlights: ["90-day horizon", "Higher projected rate", "Suited to larger allocations"],
  },
  {
    id: "plan_retirement",
    name: "Retirement",
    tagline: "For long-term financial goals",
    description:
      "A long-horizon, lower-volatility plan emphasizing capital preservation and steady projected accrual toward long-term goals.",
    riskLevel: "Conservative",
    returnType: "periodic",
    projectedRate: 0.0034,
    returnFrequency: "Weekly",
    durationDays: 365,
    minInvestment: 5_000,
    maxInvestment: 500_000,
    lockPeriodDays: 180,
    feeRate: 0.009,
    earlyWithdrawal: "penalty",
    earlyWithdrawalPenaltyRate: 0.03,
    eligibility: "All verified users",
    status: "active",
    disclosure:
      "Designed for long-term goals. A 180-day lock applies. Projected returns are not guaranteed and capital is at risk.",
    highlights: ["12-month horizon", "Lower volatility focus", "Weekly projected accrual"],
  },
  {
    id: "plan_institutional",
    name: "Institutional",
    tagline: "For eligible institutional clients",
    description:
      "A bespoke mandate for eligible institutional clients, with custom terms, reporting, and dedicated support. Terms are configured per mandate.",
    riskLevel: "High",
    returnType: "variable",
    projectedRate: 0.072, // illustrative annualized midpoint
    returnFrequency: "Monthly",
    durationDays: 180,
    minInvestment: 250_000,
    maxInvestment: null,
    lockPeriodDays: 90,
    feeRate: 0.008,
    earlyWithdrawal: "not-allowed",
    eligibility: "Eligible institutional clients only (subject to onboarding)",
    status: "active",
    disclosure:
      "Available to eligible institutional clients only. Terms are set per mandate. Variable performance; returns are not guaranteed.",
    highlights: ["Custom mandates", "Dedicated reporting", "Institutional onboarding"],
  },
];

export function getPlan(id: string): InvestmentPlan | undefined {
  return PLANS.find((p) => p.id === id);
}
