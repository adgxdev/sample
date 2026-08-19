import type { IconName } from "@/components/icons/Icon";
import type { TransactionType } from "@/types";

/**
 * Centralized presentation mapping for transactions so every surface (dashboard
 * list, transactions table, detail modal) labels and colors them identically.
 * Direction is derived from the signed `amount`, not guessed per component.
 */
export const TX_ICON: Record<TransactionType, IconName> = {
  Deposit: "Deposit",
  Withdrawal: "Withdraw",
  Investment: "Plans",
  "Investment return": "Coins",
  Exchange: "Exchange",
  Fee: "Scale",
  "Referral reward": "Sparkles",
  Adjustment: "Repeat",
};

export type TxDirection = "in" | "out" | "neutral";

/** Inflow vs outflow from the signed asset amount. */
export function txDirection(amount: number): TxDirection {
  if (amount > 0) return "in";
  if (amount < 0) return "out";
  return "neutral";
}

export const DIRECTION_SIGN: Record<TxDirection, string> = {
  in: "+",
  out: "−",
  neutral: "",
};

export const DIRECTION_TEXT: Record<TxDirection, string> = {
  in: "text-gain",
  out: "text-ink",
  neutral: "text-muted",
};

export const TX_ICON_TONE: Record<TransactionType, string> = {
  Deposit: "bg-gain/10 text-gain",
  Withdrawal: "bg-pending/10 text-pending",
  Investment: "bg-brand/10 text-brand-soft",
  "Investment return": "bg-gain/10 text-gain",
  Exchange: "bg-info/10 text-info",
  Fee: "bg-elevated text-muted",
  "Referral reward": "bg-brand/10 text-brand-soft",
  Adjustment: "bg-elevated text-muted",
};
