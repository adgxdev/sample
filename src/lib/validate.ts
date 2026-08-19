/**
 * Input validation helpers (PRD §24, §40, §60). Pure and testable. These give
 * the UI instant feedback; the backend must re-validate everything.
 */

import type { AssetSymbol } from "@/types";

export interface FieldError {
  field: string;
  message: string;
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function passwordStrength(pw: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: "Very weak" | "Weak" | "Fair" | "Good" | "Strong";
} {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  const clamped = Math.min(4, score) as 0 | 1 | 2 | 3 | 4;
  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong"] as const;
  return { score: clamped, label: labels[clamped] };
}

/**
 * Lightweight crypto address shape validation. This checks *format* only —
 * production must run real address + network + risk checks server-side
 * (PRD §24/§25). Never treat a passing check here as authorization to send.
 */
export function validateAddress(address: string, asset: AssetSymbol, network?: string): FieldError | null {
  const a = address.trim();
  if (!a) return { field: "address", message: "Enter a destination address." };

  const rules: Partial<Record<AssetSymbol, RegExp>> = {
    BTC: /^(bc1[a-z0-9]{20,80}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/,
    ETH: /^0x[a-fA-F0-9]{40}$/,
    USDT: network === "ERC-20" ? /^0x[a-fA-F0-9]{40}$/ : /^T[a-zA-Z0-9]{33}$/,
    USDC: /^0x[a-fA-F0-9]{40}$/,
    SOL: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/,
    TRX: /^T[a-zA-Z0-9]{33}$/,
    LTC: /^(ltc1[a-z0-9]{20,80}|[LM3][a-km-zA-HJ-NP-Z1-9]{26,33})$/,
  };

  const rule = rules[asset];
  if (rule && !rule.test(a)) {
    return { field: "address", message: `This does not look like a valid ${asset}${network ? ` (${network})` : ""} address.` };
  }
  return null;
}

export interface WithdrawalCheckInput {
  amount: number;
  availableUsd: number;
  minimumUsd: number;
  verified: boolean;
  address?: string;
  asset: AssetSymbol;
  network?: string;
}

export function validateWithdrawal(input: WithdrawalCheckInput): FieldError | null {
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    return { field: "amount", message: "Enter a valid amount." };
  }
  if (input.amount < input.minimumUsd) {
    return { field: "amount", message: `Minimum withdrawal is $${input.minimumUsd.toLocaleString()}.` };
  }
  if (input.amount > input.availableUsd) {
    return { field: "amount", message: "Amount exceeds your available balance." };
  }
  if (!input.verified) {
    return { field: "account", message: "Complete identity verification to withdraw." };
  }
  if (input.asset !== "USD") {
    const addrErr = validateAddress(input.address ?? "", input.asset, input.network);
    if (addrErr) return addrErr;
  }
  return null;
}
