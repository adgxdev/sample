import type {
  AssetSymbol,
  LedgerEntry,
  SupportTicket,
  TicketStatus,
  Transaction,
  TransactionStatus,
  TransactionType,
  UserProfile,
} from "@/types";
import {
  currentRates,
  dashboardMetrics,
  totalPortfolioUsd,
  walletBalances,
  type AccountState,
} from "@/services/account";
import { buildLedgerEntries, makeReference, nextId, sumUsdByType } from "@/lib/ledger";
import { roundCents } from "@/lib/format";
import type { SeedInvestment } from "@/data/demo";
import { seedAdminActivity, seedManagedUsers } from "@/data/admin-demo";

/**
 * Admin operations model (PRD §40, §60, §86).
 *
 * The admin panel manages a MULTI-USER platform. Each managed user owns a full
 * `AccountState` (ledger + transactions + investments + tickets), so every
 * balance the operator sees is DERIVED through the very same service functions
 * the customer app uses — `walletBalances`, `dashboardMetrics`,
 * `totalPortfolioUsd`. Operators never edit a stored balance; money-moving
 * actions post immutable ledger entries via the pure helpers at the bottom of
 * this file. This keeps the golden rule intact across the whole product.
 */

export type AccountStatus = "active" | "suspended";

export interface AdminNote {
  id: string;
  author: string;
  body: string;
  createdAt: string;
}

export interface ManagedUser {
  account: AccountState;
  status: AccountStatus;
  /** When the operator last saw activity from this user (demo metadata). */
  lastActiveAt: string;
  /** Free-form risk/compliance flags surfaced in the user detail view. */
  flags: string[];
  notes: AdminNote[];
}

/** An audited operator action, newest first. Demo stand-in for a real audit log. */
export interface AdminActivity {
  id: string;
  action: string;
  detail: string;
  actor: string;
  createdAt: string;
  tone: "gain" | "loss" | "info" | "pending" | "neutral";
}

export interface AdminState {
  users: ManagedUser[];
  activity: AdminActivity[];
}

/* Rows returned by the queue selectors — a transaction/ticket plus its owner. */
export interface WithdrawalRow {
  tx: Transaction;
  user: UserProfile;
  status: AccountStatus;
}
export interface DepositRow {
  tx: Transaction;
  user: UserProfile;
}
export interface TicketRow {
  ticket: SupportTicket;
  user: UserProfile;
}
export interface TransactionRow {
  tx: Transaction;
  user: UserProfile;
}
export interface InvestmentRow {
  investment: SeedInvestment;
  user: UserProfile;
}

export interface PlatformMetrics {
  totalUsers: number;
  verifiedUsers: number;
  pendingKycUsers: number;
  suspendedUsers: number;
  platformAumUsd: number;
  totalWalletUsd: number;
  totalDepositedUsd: number;
  totalWithdrawnUsd: number;
  totalReturnsPaidUsd: number;
  pendingWithdrawalUsd: number;
  pendingWithdrawalCount: number;
  pendingDepositUsd: number;
  pendingDepositCount: number;
  openTicketCount: number;
}

/** Transaction statuses that mean "still in an operator's queue". */
const OPEN_TX_STATUSES: TransactionStatus[] = ["Pending", "Processing"];
const OPEN_TICKET_STATUSES: TicketStatus[] = ["Open", "Pending"];

export function buildInitialAdminState(): AdminState {
  return { users: seedManagedUsers(), activity: seedAdminActivity() };
}

/* ------------------------------------------------------------------ */
/* Lookups                                                             */
/* ------------------------------------------------------------------ */

export function findUser(state: AdminState, userId: string): ManagedUser | undefined {
  return state.users.find((u) => u.account.user.id === userId);
}

/** Fresh sort by recency for any list of transactions. */
function byNewest<T extends { createdAt: string }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/* ------------------------------------------------------------------ */
/* Queue selectors — every row carries its owning user                */
/* ------------------------------------------------------------------ */

/** Withdrawals awaiting an operator decision (Pending/Processing), newest first. */
export function withdrawalQueue(state: AdminState): WithdrawalRow[] {
  const rows: WithdrawalRow[] = [];
  for (const mu of state.users) {
    for (const tx of mu.account.transactions) {
      if (tx.type === "Withdrawal" && OPEN_TX_STATUSES.includes(tx.status)) {
        rows.push({ tx, user: mu.account.user, status: mu.status });
      }
    }
  }
  return rows.sort((a, b) => new Date(b.tx.createdAt).getTime() - new Date(a.tx.createdAt).getTime());
}

/** All withdrawals (any status) for the history view. */
export function allWithdrawals(state: AdminState): WithdrawalRow[] {
  const rows: WithdrawalRow[] = [];
  for (const mu of state.users) {
    for (const tx of mu.account.transactions) {
      if (tx.type === "Withdrawal") rows.push({ tx, user: mu.account.user, status: mu.status });
    }
  }
  return rows.sort((a, b) => new Date(b.tx.createdAt).getTime() - new Date(a.tx.createdAt).getTime());
}

/** Deposits awaiting verification (Pending/Processing), newest first. */
export function depositQueue(state: AdminState): DepositRow[] {
  const rows: DepositRow[] = [];
  for (const mu of state.users) {
    for (const tx of mu.account.transactions) {
      if (tx.type === "Deposit" && OPEN_TX_STATUSES.includes(tx.status)) {
        rows.push({ tx, user: mu.account.user });
      }
    }
  }
  return rows.sort((a, b) => new Date(b.tx.createdAt).getTime() - new Date(a.tx.createdAt).getTime());
}

export function allDeposits(state: AdminState): DepositRow[] {
  const rows: DepositRow[] = [];
  for (const mu of state.users) {
    for (const tx of mu.account.transactions) {
      if (tx.type === "Deposit") rows.push({ tx, user: mu.account.user });
    }
  }
  return rows.sort((a, b) => new Date(b.tx.createdAt).getTime() - new Date(a.tx.createdAt).getTime());
}

/** Every transaction across the platform, for the global ledger view. */
export function allTransactions(state: AdminState): TransactionRow[] {
  const rows: TransactionRow[] = [];
  for (const mu of state.users) {
    for (const tx of mu.account.transactions) rows.push({ tx, user: mu.account.user });
  }
  return rows.sort((a, b) => new Date(b.tx.createdAt).getTime() - new Date(a.tx.createdAt).getTime());
}

/** Support tickets, open ones first then by recency. */
export function ticketQueue(state: AdminState): TicketRow[] {
  const rows: TicketRow[] = [];
  for (const mu of state.users) {
    for (const ticket of mu.account.tickets) rows.push({ ticket, user: mu.account.user });
  }
  return rows.sort((a, b) => {
    const aOpen = OPEN_TICKET_STATUSES.includes(a.ticket.status) ? 0 : 1;
    const bOpen = OPEN_TICKET_STATUSES.includes(b.ticket.status) ? 0 : 1;
    if (aOpen !== bOpen) return aOpen - bOpen;
    return new Date(b.ticket.updatedAt).getTime() - new Date(a.ticket.updatedAt).getTime();
  });
}

export function allInvestments(state: AdminState): InvestmentRow[] {
  const rows: InvestmentRow[] = [];
  for (const mu of state.users) {
    for (const investment of mu.account.investments) rows.push({ investment, user: mu.account.user });
  }
  return rows.sort((a, b) => new Date(b.investment.createdAt).getTime() - new Date(a.investment.createdAt).getTime());
}

/* ------------------------------------------------------------------ */
/* Per-user + platform derived figures (all summed from source data)  */
/* ------------------------------------------------------------------ */

/** Total USD portfolio value for one managed user (wallet + active principal). */
export function userPortfolioUsd(mu: ManagedUser): number {
  return totalPortfolioUsd(mu.account);
}

export function userWallet(mu: ManagedUser) {
  return walletBalances(mu.account);
}

export function userMetrics(mu: ManagedUser) {
  return dashboardMetrics(mu.account);
}

/** Count of items in this user's operator queues (for the users table). */
export function userOpenCounts(mu: ManagedUser): { withdrawals: number; deposits: number; tickets: number } {
  const withdrawals = mu.account.transactions.filter(
    (t) => t.type === "Withdrawal" && OPEN_TX_STATUSES.includes(t.status),
  ).length;
  const deposits = mu.account.transactions.filter(
    (t) => t.type === "Deposit" && OPEN_TX_STATUSES.includes(t.status),
  ).length;
  const tickets = mu.account.tickets.filter((t) => OPEN_TICKET_STATUSES.includes(t.status)).length;
  return { withdrawals, deposits, tickets };
}

export function platformMetrics(state: AdminState): PlatformMetrics {
  const rates = currentRates();
  let platformAumUsd = 0;
  let totalWalletUsd = 0;
  let totalDepositedUsd = 0;
  let totalWithdrawnUsd = 0;
  let totalReturnsPaidUsd = 0;
  let pendingWithdrawalUsd = 0;
  let pendingWithdrawalCount = 0;
  let pendingDepositUsd = 0;
  let pendingDepositCount = 0;
  let openTicketCount = 0;
  let verifiedUsers = 0;
  let pendingKycUsers = 0;
  let suspendedUsers = 0;

  for (const mu of state.users) {
    const m = dashboardMetrics(mu.account);
    platformAumUsd += totalPortfolioUsd(mu.account);
    totalWalletUsd += m.walletBalanceUsd;
    totalDepositedUsd += m.totalDepositedUsd;
    totalWithdrawnUsd += m.totalWithdrawnUsd;
    totalReturnsPaidUsd += m.totalEarnedUsd;

    if (mu.account.user.verificationStatus === "verified") verifiedUsers += 1;
    if (mu.account.user.verificationStatus === "pending") pendingKycUsers += 1;
    if (mu.status === "suspended") suspendedUsers += 1;

    for (const tx of mu.account.transactions) {
      if (tx.type === "Withdrawal" && OPEN_TX_STATUSES.includes(tx.status)) {
        pendingWithdrawalUsd += Math.abs(tx.usdValue);
        pendingWithdrawalCount += 1;
      }
      if (tx.type === "Deposit" && OPEN_TX_STATUSES.includes(tx.status)) {
        pendingDepositUsd += Math.abs(tx.usdValue);
        pendingDepositCount += 1;
      }
    }
    openTicketCount += mu.account.tickets.filter((t) => OPEN_TICKET_STATUSES.includes(t.status)).length;
  }

  // `rates` participates so the dependency is explicit even though dashboardMetrics
  // already reconciles against it internally.
  void rates;

  return {
    totalUsers: state.users.length,
    verifiedUsers,
    pendingKycUsers,
    suspendedUsers,
    platformAumUsd: roundCents(platformAumUsd),
    totalWalletUsd: roundCents(totalWalletUsd),
    totalDepositedUsd: roundCents(totalDepositedUsd),
    totalWithdrawnUsd: roundCents(totalWithdrawnUsd),
    totalReturnsPaidUsd: roundCents(totalReturnsPaidUsd),
    pendingWithdrawalUsd: roundCents(pendingWithdrawalUsd),
    pendingWithdrawalCount,
    pendingDepositUsd: roundCents(pendingDepositUsd),
    pendingDepositCount,
    openTicketCount,
  };
}

/** Net USD flow per day across the platform (deposits in, withdrawals out). */
export interface FlowPoint {
  t: string;
  deposits: number;
  withdrawals: number;
  returns: number;
}

export function platformFlowSeries(state: AdminState, days = 30): FlowPoint[] {
  const now = Date.now();
  const start = now - days * 86_400_000;
  const buckets = new Map<string, FlowPoint>();

  for (let d = 0; d <= days; d++) {
    const key = new Date(start + d * 86_400_000).toISOString().slice(0, 10);
    buckets.set(key, { t: key, deposits: 0, withdrawals: 0, returns: 0 });
  }

  for (const mu of state.users) {
    for (const tx of mu.account.transactions) {
      if (tx.status !== "Completed") continue;
      const ts = new Date(tx.createdAt).getTime();
      if (ts < start) continue;
      const key = new Date(ts).toISOString().slice(0, 10);
      const bucket = buckets.get(key);
      if (!bucket) continue;
      if (tx.type === "Deposit") bucket.deposits += Math.abs(tx.usdValue);
      else if (tx.type === "Withdrawal") bucket.withdrawals += Math.abs(tx.usdValue);
      else if (tx.type === "Investment return") bucket.returns += Math.abs(tx.usdValue);
    }
  }

  return Array.from(buckets.values()).map((b) => ({
    t: b.t,
    deposits: roundCents(b.deposits),
    withdrawals: roundCents(b.withdrawals),
    returns: roundCents(b.returns),
  }));
}

/** Platform-wide realized total for a transaction type (Completed only). */
export function platformSumByType(state: AdminState, type: TransactionType): number {
  return state.users.reduce((sum, mu) => sum + sumUsdByType(mu.account.transactions, type), 0);
}

/* ================================================================== */
/* Pure money-mutation helpers                                         */
/*                                                                     */
/* These return a NEW AccountState. They post immutable ledger entries */
/* through buildLedgerEntries — never editing a stored balance — so    */
/* balances stay derived. The admin reducer calls these; components    */
/* never do ledger math directly (PRD §42, §78).                       */
/* ================================================================== */

/** Set a transaction's status, optionally recording who/why via a note suffix. */
function patchTx(
  txs: Transaction[],
  txId: string,
  status: TransactionStatus,
  noteSuffix?: string,
): Transaction[] {
  return txs.map((t) =>
    t.id === txId
      ? { ...t, status, note: noteSuffix ? appendNote(t.note, noteSuffix) : t.note }
      : t,
  );
}

function appendNote(note: string | undefined, suffix: string): string {
  return note ? `${note} · ${suffix}` : suffix;
}

/**
 * Approve a pending withdrawal. The funds were already reserved (a hold); on
 * approval we post the ledger DEBIT that settles the money out, and move the
 * transaction to Completed so it stops reserving and starts counting as a
 * realized outflow. Idempotent: a non-pending/processing tx is returned as-is.
 */
export function approveWithdrawal(state: AccountState, txId: string): AccountState {
  const tx = state.transactions.find((t) => t.id === txId);
  if (!tx || tx.type !== "Withdrawal" || !["Pending", "Processing"].includes(tx.status)) {
    return state;
  }
  const now = new Date().toISOString();
  const ledger = [
    ...state.ledger,
    ...buildLedgerEntries(
      tx.id,
      { userId: state.user.id, type: "Withdrawal", entries: [{ asset: tx.asset, delta: tx.amount }] },
      now,
    ),
  ];
  return {
    ...state,
    ledger,
    transactions: patchTx(state.transactions, txId, "Completed", "approved by operations"),
  };
}

/**
 * Reject a pending withdrawal. No ledger movement — the hold simply releases
 * (the funds return to available because the tx is no longer Pending). We mark
 * it Rejected and keep the reason for the audit trail.
 */
export function rejectWithdrawal(state: AccountState, txId: string, reason: string): AccountState {
  const tx = state.transactions.find((t) => t.id === txId);
  if (!tx || tx.type !== "Withdrawal" || !["Pending", "Processing"].includes(tx.status)) {
    return state;
  }
  return {
    ...state,
    transactions: patchTx(state.transactions, txId, "Rejected", `rejected: ${reason}`),
  };
}

/** Move a pending withdrawal to Processing (acknowledged, not yet settled). */
export function markWithdrawalProcessing(state: AccountState, txId: string): AccountState {
  const tx = state.transactions.find((t) => t.id === txId);
  if (!tx || tx.type !== "Withdrawal" || tx.status !== "Pending") return state;
  return { ...state, transactions: patchTx(state.transactions, txId, "Processing", "marked processing") };
}

/**
 * Verify (confirm) a pending deposit. Posts the ledger CREDIT and completes the
 * transaction so the wallet reflects the funds. Idempotent for settled tx.
 */
export function verifyDeposit(state: AccountState, txId: string): AccountState {
  const tx = state.transactions.find((t) => t.id === txId);
  if (!tx || tx.type !== "Deposit" || !["Pending", "Processing"].includes(tx.status)) {
    return state;
  }
  const now = new Date().toISOString();
  const ledger = [
    ...state.ledger,
    ...buildLedgerEntries(
      tx.id,
      { userId: state.user.id, type: "Deposit", entries: [{ asset: tx.asset, delta: tx.amount }] },
      now,
    ),
  ];
  return {
    ...state,
    ledger,
    transactions: patchTx(state.transactions, txId, "Completed", "verified by operations"),
  };
}

/** Reject an unverified deposit — no ledger movement, just a status change. */
export function rejectDeposit(state: AccountState, txId: string, reason: string): AccountState {
  const tx = state.transactions.find((t) => t.id === txId);
  if (!tx || tx.type !== "Deposit" || !["Pending", "Processing"].includes(tx.status)) {
    return state;
  }
  return {
    ...state,
    transactions: patchTx(state.transactions, txId, "Rejected", `rejected: ${reason}`),
  };
}

/**
 * Post a manual balance adjustment (credit or debit) in USD. Creates a settled
 * `Adjustment` transaction AND its ledger entry, so the correction is auditable
 * and the balance stays fully derived. `delta` is signed (+credit / −debit).
 */
export function postAdjustment(state: AccountState, deltaUsd: number, reason: string): AccountState {
  if (!Number.isFinite(deltaUsd) || deltaUsd === 0) return state;
  const now = new Date().toISOString();
  const txId = nextId("tx");
  const tx: Transaction = {
    id: txId,
    reference: makeReference(),
    userId: state.user.id,
    type: "Adjustment",
    status: "Completed",
    asset: "USD",
    amount: roundCents(deltaUsd),
    usdValue: roundCents(Math.abs(deltaUsd)),
    note: appendNote(reason, "manual adjustment by operations"),
    createdAt: now,
  };
  const ledger = [
    ...state.ledger,
    ...buildLedgerEntries(
      txId,
      { userId: state.user.id, type: "Adjustment", entries: [{ asset: "USD", delta: tx.amount }] },
      now,
    ),
  ];
  return { ...state, ledger, transactions: [tx, ...state.transactions] };
}

/** Set a user's KYC/verification status (compliance action). */
export function setVerification(
  state: AccountState,
  status: UserProfile["verificationStatus"],
): AccountState {
  return { ...state, user: { ...state.user, verificationStatus: status } };
}

/** Append an operator reply to a ticket and set its status. */
export function replyToTicket(
  state: AccountState,
  ticketId: string,
  body: string,
  status: TicketStatus,
  operatorName: string,
): AccountState {
  const now = new Date().toISOString();
  return {
    ...state,
    tickets: state.tickets.map((t) =>
      t.id === ticketId
        ? {
            ...t,
            status,
            updatedAt: now,
            messages: [
              ...t.messages,
              {
                id: nextId("msg"),
                author: "support",
                authorName: operatorName,
                body,
                createdAt: now,
              },
            ],
          }
        : t,
    ),
  };
}

/** Change only a ticket's status (e.g. resolve without replying). */
export function setTicketStatus(state: AccountState, ticketId: string, status: TicketStatus): AccountState {
  const now = new Date().toISOString();
  return {
    ...state,
    tickets: state.tickets.map((t) => (t.id === ticketId ? { ...t, status, updatedAt: now } : t)),
  };
}

/** Helper used by the reducer to build an audit-log entry. */
export function makeActivity(
  action: string,
  detail: string,
  actor: string,
  tone: AdminActivity["tone"],
): AdminActivity {
  return { id: nextId("act"), action, detail, actor, tone, createdAt: new Date().toISOString() };
}

