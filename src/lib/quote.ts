/**
 * Exchange quote engine (PRD §19–§20).
 *
 * Quotes are time-boxed: an exchange cannot execute against a stale quote.
 * In production every calculation happens server-side; this module models the
 * same rules so the UI preview and the authoritative path agree.
 */

import type { AssetSymbol, ExchangeQuote } from "@/types";
import { nextId } from "@/lib/ledger";
import { roundCents } from "@/lib/format";

/** Quotes live for this long before they must be refreshed. */
export const QUOTE_TTL_MS = 20_000;

const PLATFORM_FEE_RATE = 0.001; // 0.10%

export interface QuoteInput {
  from: AssetSymbol;
  to: AssetSymbol;
  fromAmount: number;
  /** USD price for each asset (USD itself = 1). */
  ratesUsd: Partial<Record<AssetSymbol, number>>;
  /** Flat network fee in the destination asset, if any. */
  networkFee?: number;
  now?: number;
}

export function createQuote(input: QuoteInput): ExchangeQuote {
  const now = input.now ?? Date.now();
  const fromRate = input.from === "USD" ? 1 : input.ratesUsd[input.from] ?? 0;
  const toRate = input.to === "USD" ? 1 : input.ratesUsd[input.to] ?? 0;

  if (fromRate <= 0 || toRate <= 0) {
    throw new Error("Unsupported asset pair for quote.");
  }

  const usdIn = input.fromAmount * fromRate;
  const platformFeeUsd = roundCents(usdIn * PLATFORM_FEE_RATE);
  const networkFee = input.networkFee ?? 0;
  const usdAfterFee = Math.max(0, usdIn - platformFeeUsd);
  const grossTo = usdAfterFee / toRate;
  const toAmount = Math.max(0, grossTo - networkFee);

  return {
    id: nextId("qte"),
    from: input.from,
    to: input.to,
    fromAmount: input.fromAmount,
    toAmount,
    rate: fromRate / toRate, // units of `to` per 1 unit of `from`
    platformFee: platformFeeUsd,
    networkFee,
    createdAt: now,
    expiresAt: now + QUOTE_TTL_MS,
  };
}

export function isQuoteValid(quote: ExchangeQuote, now = Date.now()): boolean {
  return now < quote.expiresAt && quote.fromAmount > 0;
}

export function quoteSecondsLeft(quote: ExchangeQuote, now = Date.now()): number {
  return Math.max(0, Math.ceil((quote.expiresAt - now) / 1000));
}

/**
 * Guard used before executing an exchange. Rejects stale quotes so a user can
 * never trade on an expired rate (PRD §20).
 */
export function assertExecutable(quote: ExchangeQuote, now = Date.now()): void {
  if (!isQuoteValid(quote, now)) {
    throw new Error("This quote has expired. Refresh to get a new rate.");
  }
}
