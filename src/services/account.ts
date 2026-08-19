import type {
  AppNotification,
  AssetSymbol,
  DashboardMetrics,
  LedgerEntry,
  PortfolioPoint,
  SupportTicket,
  Transaction,
  UserProfile,
  WalletBalance,
} from "@/types";
import {
  DEMO_USER,
  demoRate,
  seedInvestments,
  seedLedgerEntries,
  seedNotifications,
  seedTickets,
  seedTransactions,
  type SeedInvestment,
} from "@/data/demo";
import {
  portfolioValueUsd,
  reconcileAll,
  sumUsdByType,
} from "@/lib/ledger";
import { roundCents } from "@/lib/format";

/**
 * The full working state for the authenticated experience. Balances and
 * metrics are DERIVED from `ledger` + `transactions` — they are never stored as
 * standalone mutable numbers (PRD §42, §78). This is the client mirror of what a
 * real backend would compute and return.
 */
export interface AccountState {
  user: UserProfile;
  ledger: LedgerEntry[];
  transactions: Transaction[];
  investments: SeedInvestment[];
  notifications: AppNotification[];
  tickets: SupportTicket[];
}

export function buildInitialAccount(): AccountState {
  return {
    user: DEMO_USER,
    ledger: seedLedgerEntries(),
    transactions: seedTransactions().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
    investments: seedInvestments(),
    notifications: seedNotifications(DEMO_USER.id).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
    tickets: seedTickets(DEMO_USER.id),
  };
}

/** Reserved funds = active investment principal that is currently locked. */
export function reservedByAsset(state: AccountState): Partial<Record<AssetSymbol, number>> {
  const reserved: Partial<Record<AssetSymbol, number>> = {};
  // Pending AND processing withdrawals hold USD: neither has posted a ledger
  // debit yet, so the funds must stay reserved (not available) until the
  // withdrawal either completes (posts the debit) or is rejected (releases).
  const pendingWithdrawals = state.transactions
    .filter((t) => t.type === "Withdrawal" && (t.status === "Pending" || t.status === "Processing"))
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  reserved.USD = roundCents(pendingWithdrawals);
  return reserved;
}

export function currentRates(): Partial<Record<AssetSymbol, number>> {
  return {
    USD: 1,
    BTC: demoRate("BTC"),
    ETH: demoRate("ETH"),
    USDT: 1,
    USDC: 1,
    SOL: demoRate("SOL"),
    XRP: demoRate("XRP"),
    BNB: demoRate("BNB"),
    TRX: demoRate("TRX"),
    LTC: demoRate("LTC"),
  };
}

export function walletBalances(state: AccountState): WalletBalance[] {
  return reconcileAll(state.ledger, reservedByAsset(state), currentRates()).filter(
    (b) => Math.abs(b.available) > 1e-9 || Math.abs(b.reserved) > 1e-9,
  );
}

export function totalPortfolioUsd(state: AccountState): number {
  const walletUsd = portfolioValueUsd(state.ledger, currentRates());
  const activePrincipal = state.investments
    .filter((i) => i.status === "Active")
    .reduce((sum, i) => sum + i.principalAmount, 0);
  return roundCents(walletUsd + activePrincipal);
}

/**
 * Derive the dashboard metric cards (PRD §41). Every figure is computed from
 * source transactions/ledger — nothing is hard-coded.
 */
export function dashboardMetrics(state: AccountState): DashboardMetrics {
  const walletUsd = portfolioValueUsd(state.ledger, currentRates());
  const totalEarned = sumUsdByType(state.transactions, "Investment return");
  const totalDeposited = sumUsdByType(state.transactions, "Deposit");
  const totalWithdrawn = sumUsdByType(state.transactions, "Withdrawal");
  const referralBonus = sumUsdByType(state.transactions, "Referral reward");

  const activeInvestmentUsd = state.investments
    .filter((i) => i.status === "Active")
    .reduce((sum, i) => sum + i.principalAmount, 0);

  const pendingWithdrawalUsd = state.transactions
    .filter((t) => t.type === "Withdrawal" && (t.status === "Pending" || t.status === "Processing"))
    .reduce((sum, t) => sum + Math.abs(t.usdValue), 0);

  const deposits = state.transactions
    .filter((t) => t.type === "Deposit" && t.status === "Completed")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const activePlans = state.investments.filter((i) => i.status === "Active");
  const currentPlan =
    activePlans.length > 0
      ? Array.from(new Set(activePlans.map((i) => i.planName))).join(", ")
      : null;

  return {
    walletBalanceUsd: roundCents(walletUsd),
    totalEarnedUsd: totalEarned,
    activeInvestmentUsd: roundCents(activeInvestmentUsd),
    totalWithdrawnUsd: totalWithdrawn,
    totalDepositedUsd: totalDeposited,
    currentPlan,
    lastDepositUsd: deposits[0]?.usdValue ?? 0,
    pendingWithdrawalUsd: roundCents(pendingWithdrawalUsd),
    referralBonusUsd: referralBonus,
  };
}

/**
 * Build a portfolio value time series for the performance chart by replaying
 * transactions chronologically (PRD §41).
 *
 * Portfolio *value* only changes with external flows and earnings:
 *   + Deposit, + Investment return, + Referral reward, − Withdrawal, − Fee.
 * Investment principal moves and exchanges are INTERNAL transfers (wallet ↔
 * locked / asset ↔ asset) and net to zero in total value, so they don't make
 * the line jump. The window ends now and never starts before first activity.
 */
export function portfolioSeries(state: AccountState, days = 60): PortfolioPoint[] {
  const now = Date.now();
  const completed = [...state.transactions]
    .filter((t) => t.status === "Completed")
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  if (completed.length === 0) return [];

  const valueDelta = (t: Transaction): number => {
    switch (t.type) {
      case "Deposit":
      case "Investment return":
      case "Referral reward":
        return Math.abs(t.usdValue);
      case "Withdrawal":
      case "Fee":
        return -Math.abs(t.usdValue);
      default:
        return 0; // Investment principal, Exchange, Adjustment = internal
    }
  };

  const firstTx = new Date(completed[0].createdAt).getTime();
  const requestedStart = now - days * 86_400_000;
  const windowStart = Math.max(requestedStart, firstTx - 86_400_000);

  let running = 0;
  let deposits = 0;
  let withdrawals = 0;
  let txIdx = 0;

  // Fold in everything that settled before the visible window.
  while (txIdx < completed.length && new Date(completed[txIdx].createdAt).getTime() < windowStart) {
    const t = completed[txIdx];
    running += valueDelta(t);
    if (t.type === "Deposit") deposits += Math.abs(t.usdValue);
    if (t.type === "Withdrawal") withdrawals += Math.abs(t.usdValue);
    txIdx++;
  }

  const totalDays = Math.max(1, Math.ceil((now - windowStart) / 86_400_000));
  const points: PortfolioPoint[] = [];

  for (let d = 0; d <= totalDays; d++) {
    const dayEnd = windowStart + d * 86_400_000;
    while (txIdx < completed.length && new Date(completed[txIdx].createdAt).getTime() <= dayEnd) {
      const t = completed[txIdx];
      running += valueDelta(t);
      if (t.type === "Deposit") deposits += Math.abs(t.usdValue);
      if (t.type === "Withdrawal") withdrawals += Math.abs(t.usdValue);
      txIdx++;
    }
    points.push({
      t: new Date(dayEnd).toISOString(),
      portfolio: roundCents(Math.max(0, running)),
      deposits: roundCents(deposits),
      withdrawals: roundCents(withdrawals),
    });
  }
  return points;
}

export function unreadCount(state: AccountState): number {
  return state.notifications.filter((n) => !n.read).length;
}
