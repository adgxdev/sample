/**
 * Ledger-based accounting (PRD §42, §44, §78).
 *
 * The golden rule: balances are NEVER stored as mutable numbers. Every
 * balance-changing event produces immutable ledger entries, and the wallet
 * balance is DERIVED by reconciling (summing) those entries. This module is
 * pure and fully unit-testable.
 */

import type {
  AssetSymbol,
  LedgerEntry,
  Transaction,
  TransactionType,
  WalletBalance,
} from "@/types";

let seq = 0;
/** Deterministic-ish id generator (fine for demo; backend would use uuid). */
export function nextId(prefix: string): string {
  seq += 1;
  return `${prefix}_${Date.now().toString(36)}${seq.toString(36)}`;
}

export function makeReference(): string {
  const rand = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `MRD-${rand}`;
}

/**
 * Post a transaction: returns the transaction plus the ledger entries it
 * generates. A single financial event can touch multiple assets (e.g. an
 * exchange debits USD and credits BTC), so callers may pass multiple deltas.
 */
export interface LedgerPosting {
  userId: string;
  type: TransactionType;
  entries: Array<{ asset: AssetSymbol; delta: number }>;
}

export function buildLedgerEntries(
  transactionId: string,
  posting: LedgerPosting,
  createdAt: string,
): LedgerEntry[] {
  return posting.entries.map((e) => ({
    id: nextId("led"),
    userId: posting.userId,
    transactionId,
    asset: e.asset,
    delta: roundUnit(e.delta),
    reason: posting.type,
    createdAt,
  }));
}

/** Round to a sane number of units to prevent float dust. */
function roundUnit(n: number): number {
  return Math.round((n + Number.EPSILON) * 1e8) / 1e8;
}

/**
 * Reconcile a wallet balance for a single asset from its ledger entries.
 * `reserved` is supplied separately (pending withdrawals / active investments)
 * because reservations are holds against available funds, not ledger debits
 * until they settle.
 */
export function reconcileBalance(
  asset: AssetSymbol,
  entries: LedgerEntry[],
  reserved: number,
  usdRate: number,
): WalletBalance {
  const total = entries
    .filter((e) => e.asset === asset)
    .reduce((sum, e) => sum + e.delta, 0);
  const available = roundUnit(total - reserved);
  return {
    asset,
    available,
    reserved: roundUnit(reserved),
    usdValue: roundUnit(available * usdRate),
  };
}

/** Reconcile every asset that appears in the ledger. */
export function reconcileAll(
  entries: LedgerEntry[],
  reservedByAsset: Partial<Record<AssetSymbol, number>>,
  ratesUsd: Partial<Record<AssetSymbol, number>>,
): WalletBalance[] {
  const assets = new Set<AssetSymbol>(entries.map((e) => e.asset));
  Object.keys(reservedByAsset).forEach((a) => assets.add(a as AssetSymbol));
  return Array.from(assets).map((asset) =>
    reconcileBalance(asset, entries, reservedByAsset[asset] ?? 0, ratesUsd[asset] ?? (asset === "USD" ? 1 : 0)),
  );
}

/** Total portfolio value in USD across all assets (available + reserved). */
export function portfolioValueUsd(
  entries: LedgerEntry[],
  ratesUsd: Partial<Record<AssetSymbol, number>>,
): number {
  const byAsset = new Map<AssetSymbol, number>();
  for (const e of entries) {
    byAsset.set(e.asset, (byAsset.get(e.asset) ?? 0) + e.delta);
  }
  let total = 0;
  byAsset.forEach((units, asset) => {
    const rate = asset === "USD" ? 1 : ratesUsd[asset] ?? 0;
    total += units * rate;
  });
  return roundUnit(total);
}

/**
 * Sum realized USD movements by transaction type from a list of completed
 * transactions. Used to derive dashboard metrics (total deposited, withdrawn,
 * earned) from source data rather than hard-coded numbers.
 */
export function sumUsdByType(
  transactions: Transaction[],
  type: TransactionType,
  statuses: Transaction["status"][] = ["Completed"],
): number {
  return roundUnit(
    transactions
      .filter((t) => t.type === type && statuses.includes(t.status))
      .reduce((sum, t) => sum + Math.abs(t.usdValue), 0),
  );
}

/**
 * Idempotency guard. Financial operations must not double-process. Callers
 * check the key before applying; if seen, the prior transaction id is returned.
 * (PRD §44, §86.)
 */
export class IdempotencyStore {
  private seen = new Map<string, string>();

  has(key: string): boolean {
    return this.seen.has(key);
  }
  get(key: string): string | undefined {
    return this.seen.get(key);
  }
  remember(key: string, transactionId: string): void {
    this.seen.set(key, transactionId);
  }
}
