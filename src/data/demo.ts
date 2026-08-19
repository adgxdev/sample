import type {
  AppNotification,
  AssetSymbol,
  LedgerEntry,
  SupportMessage,
  SupportTicket,
  Transaction,
  UserProfile,
} from "@/types";
import { buildLedgerEntries, makeReference } from "@/lib/ledger";

/**
 * Demo seed data for the authenticated experience.
 *
 * In production this comes from a real database. Here it stands in for the
 * backend: the UI reads balances through services, never by touching these
 * arrays directly, and never mutates them from a component.
 */

export const DEMO_USER: UserProfile = {
  id: "user_demo",
  firstName: "Amara",
  lastName: "Okafor",
  username: "amara",
  email: "demo@meridian.finance",
  phone: "+1 (555) 014-2208",
  country: "Nigeria",
  verificationStatus: "verified",
  twoFactorEnabled: false,
  createdAt: "2026-05-14T09:12:00.000Z",
  referralCode: "AMARA7Q2",
};

/** Stable demo prices (used when live data is unavailable or for non-crypto pairs). */
export const DEMO_RATES_USD: Record<string, number> = {
  USD: 1,
  BTC: 59_842.5,
  ETH: 3_215.4,
  USDT: 1,
  USDC: 1,
  SOL: 148.2,
  XRP: 0.61,
  BNB: 542.1,
  TRX: 0.13,
  LTC: 72.4,
};

/** Demo USD rate per asset, keyed by symbol. */
export function demoRate(symbol: AssetSymbol | string): number {
  return DEMO_RATES_USD[symbol] ?? 0;
}

/* ------------------------------------------------------------------ */
/* Ledger seed — a small but realistic history for the demo user.      */
/* ------------------------------------------------------------------ */

type SeedTx = Omit<Transaction, "id" | "reference" | "userId" | "createdAt"> & { daysAgo: number };

function isoDaysAgo(days: number, hourOffset = 10): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(9 + (hourOffset % 8), 15 + (days % 40), 0, 0);
  return d.toISOString();
}

const SEED_TXS: SeedTx[] = [
  // --- Deposits (fund the account) ---
  { type: "Deposit", status: "Completed", asset: "USD", amount: 14000, usdValue: 14000, daysAgo: 60, note: "Bank transfer · Provider: SecurePay" },
  { type: "Deposit", status: "Completed", asset: "USD", amount: 5000, usdValue: 5000, daysAgo: 45, note: "Bank transfer · Provider: SecurePay" },
  { type: "Deposit", status: "Completed", asset: "BTC", amount: 0.05, usdValue: 3000, daysAgo: 30, network: "Bitcoin", blockchainTxHash: "3f8a2b1c9d4e5f60718293a4b5c6d7e8f9a0b1c2d3e4f5", note: "On-chain deposit" },
  { type: "Deposit", status: "Completed", asset: "USD", amount: 3000, usdValue: 3000, daysAgo: 21, note: "PayPal" },
  { type: "Deposit", status: "Completed", asset: "USDT", amount: 500, usdValue: 500, daysAgo: 12, network: "TRC-20", blockchainTxHash: "9f1e2d3c4b5a69788796a5b4c3d2e1f0a9b8c7d6e5f4a3b2", note: "Stablecoin deposit" },

  // --- Matured Beginners: principal 4000 out at 58d; principal back + $126 profit at 51d ---
  { type: "Investment", status: "Completed", asset: "USD", amount: -4000, usdValue: 4000, daysAgo: 58, note: "Beginners plan · principal allocated" },
  { type: "Investment", status: "Completed", asset: "USD", amount: 4000, usdValue: 4000, daysAgo: 51, note: "Beginners plan · principal returned at maturity" },
  { type: "Investment return", status: "Completed", asset: "USD", amount: 126, usdValue: 126, daysAgo: 51, note: "Beginners plan · return credited" },

  // --- Completed Classic: principal 5000 out at 45d; principal back + $780 profit at 15d ---
  { type: "Investment", status: "Completed", asset: "USD", amount: -5000, usdValue: 5000, daysAgo: 45, note: "Classic plan · principal allocated" },
  { type: "Investment", status: "Completed", asset: "USD", amount: 5000, usdValue: 5000, daysAgo: 15, note: "Classic plan · principal returned at maturity" },
  { type: "Investment return", status: "Completed", asset: "USD", amount: 780, usdValue: 780, daysAgo: 15, note: "Classic plan · return credited" },

  // --- Active investments (principal out; locked, not yet returned) ---
  { type: "Investment", status: "Completed", asset: "USD", amount: -6000, usdValue: 6000, daysAgo: 21, note: "Classic plan · principal (active)" },
  { type: "Investment", status: "Completed", asset: "USD", amount: -5000, usdValue: 5000, daysAgo: 14, note: "Classic plan · principal (active)" },
  { type: "Investment", status: "Completed", asset: "USD", amount: -3000, usdValue: 3000, daysAgo: 5, note: "Beginners plan · principal (active)" },

  // --- Interim returns credited from active plans (profit only) ---
  { type: "Investment return", status: "Completed", asset: "USD", amount: 156, usdValue: 156, daysAgo: 9, note: "Classic plan · return credited" },
  { type: "Investment return", status: "Completed", asset: "USD", amount: 119.4, usdValue: 119.4, daysAgo: 4, note: "Classic plan · return credited" },
  { type: "Investment return", status: "Completed", asset: "USD", amount: 67.5, usdValue: 67.5, daysAgo: 2, note: "Beginners plan · return credited" },

  // --- Withdrawals ---
  { type: "Withdrawal", status: "Completed", asset: "USD", amount: -1500, usdValue: 1500, daysAgo: 40, note: "Withdrawn to bank account" },
  { type: "Withdrawal", status: "Completed", asset: "USD", amount: -750, usdValue: 750, daysAgo: 15, note: "Withdrawn to PayPal" },

  // --- Exchange USD -> BTC (debit USD, credit BTC) + fee ---
  { type: "Exchange", status: "Completed", asset: "USD", amount: -1200, usdValue: 1200, daysAgo: 8, note: "Exchange USD → BTC" },
  { type: "Exchange", status: "Completed", asset: "BTC", amount: 0.02, usdValue: 1200, daysAgo: 8, note: "Exchange USD → BTC" },
  { type: "Fee", status: "Completed", asset: "USD", amount: -2.5, usdValue: 2.5, daysAgo: 8, note: "Exchange platform fee" },

  // --- Pending withdrawal (reserved, awaiting review) ---
  { type: "Withdrawal", status: "Pending", asset: "USD", amount: -1200, usdValue: 1200, daysAgo: 0, note: "Awaiting review" },
];

function toIso(daysAgo: number): string {
  return isoDaysAgo(daysAgo);
}

export function seedTransactions(): Transaction[] {
  return SEED_TXS.map(({ daysAgo, ...rest }, i) => ({
    ...rest,
    id: `tx_seed_${i}`,
    reference: makeReference(),
    userId: DEMO_USER.id,
    createdAt: toIso(daysAgo),
  }));
}

/**
 * Build the ledger entries from the seed transactions. Debits (negative
 * amount) produce negative deltas. This is the single source of truth for
 * balances — the same code path a real backend would use.
 *
 * Only settled (`Completed`) transactions post to the ledger. Pending items
 * (e.g. a withdrawal awaiting review) are holds, not ledger movements — they
 * reserve funds via `reservedByAsset` and only post once an operator approves
 * them. This mirrors the runtime rule in AccountContext exactly, so a pending
 * withdrawal isn't double-counted (once as a ledger debit, once as a reserve).
 */
export function seedLedgerEntries(): LedgerEntry[] {
  const txs = seedTransactions().filter((tx) => tx.status === "Completed");
  const entries: LedgerEntry[] = [];
  txs.forEach((tx) => {
    entries.push(
      ...buildLedgerEntries(
        tx.id,
        {
          userId: DEMO_USER.id,
          type: tx.type,
          entries: [{ asset: tx.asset, delta: tx.amount }],
        },
        tx.createdAt,
      ),
    );
  });
  return entries;
}

/* ------------------------------------------------------------------ */
/* Seed investments (active + historical).                             */
/* ------------------------------------------------------------------ */

export interface SeedInvestment {
  id: string;
  planId: string;
  planName: string;
  asset: AssetSymbol;
  principalAmount: number;
  startDate: string;
  maturityDate: string;
  projectedReturn: number;
  realizedReturn: number;
  fees: number;
  status: "Pending" | "Active" | "Matured" | "Completed";
  createdAt: string;
}

function dateDaysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

function dateDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export function seedInvestments(): SeedInvestment[] {
  return [
    {
      id: "inv_classic_1",
      planId: "plan_classic",
      planName: "Classic",
      asset: "USD",
      principalAmount: 5000,
      startDate: dateDaysAgo(14),
      maturityDate: dateDaysFromNow(16),
      projectedReturn: 780,
      realizedReturn: 275.4,
      fees: 62.5,
      status: "Active",
      createdAt: dateDaysAgo(14),
    },
    {
      id: "inv_classic_2",
      planId: "plan_classic",
      planName: "Classic",
      asset: "USD",
      principalAmount: 6000,
      startDate: dateDaysAgo(21),
      maturityDate: dateDaysFromNow(9),
      projectedReturn: 936,
      realizedReturn: 0,
      fees: 75,
      status: "Active",
      createdAt: dateDaysAgo(21),
    },
    {
      id: "inv_beginners_1",
      planId: "plan_beginners",
      planName: "Beginners",
      asset: "USD",
      principalAmount: 3000,
      startDate: dateDaysAgo(5),
      maturityDate: dateDaysFromNow(2),
      projectedReturn: 94.5,
      realizedReturn: 67.5,
      fees: 30,
      status: "Active",
      createdAt: dateDaysAgo(5),
    },
    {
      id: "inv_beginners_old",
      planId: "plan_beginners",
      planName: "Beginners",
      asset: "USD",
      principalAmount: 4000,
      startDate: dateDaysAgo(58),
      maturityDate: dateDaysAgo(51),
      projectedReturn: 126,
      realizedReturn: 126,
      fees: 40,
      status: "Matured",
      createdAt: dateDaysAgo(58),
    },
    {
      id: "inv_classic_old",
      planId: "plan_classic",
      planName: "Classic",
      asset: "USD",
      principalAmount: 5000,
      startDate: dateDaysAgo(45),
      maturityDate: dateDaysAgo(15),
      projectedReturn: 780,
      realizedReturn: 780,
      fees: 62.5,
      status: "Completed",
      createdAt: dateDaysAgo(45),
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Seed notifications.                                                 */
/* ------------------------------------------------------------------ */

export function seedNotifications(userId: string): AppNotification[] {
  const mk = (
    id: string,
    type: AppNotification["type"],
    title: string,
    body: string,
    daysAgo: number,
    read: boolean,
    href?: string,
  ): AppNotification => ({
    id,
    userId,
    type,
    title,
    body,
    read,
    createdAt: toIso(daysAgo),
    href,
  });

  return [
    mk("notif_1", "investment-created", "Investment active", "Your Beginners plan investment of $3,000 is now active.", 5, false, "/user/investments"),
    mk("notif_2", "return-credited", "Return credited", "$91.80 credited to your wallet from the Classic plan.", 2, false, "/user/transactions"),
    mk("notif_3", "deposit-confirmed", "Deposit confirmed", "Your USDT deposit of 500 USDT was confirmed on-chain.", 12, true, "/user/transactions"),
    mk("notif_4", "security-alert", "New login detected", "A new login from Lagos, NG on a Chrome browser was detected.", 3, false, "/user/profile"),
    mk("notif_5", "withdrawal-requested", "Withdrawal received", "Your withdrawal request for $1,200 is awaiting review.", 0, false, "/user/withdraw"),
    mk("notif_6", "announcement", "New plan terms", "Review updated disclosure language on the Institutional plan.", 6, true, "/user/plans"),
  ];
}

/* ------------------------------------------------------------------ */
/* Seed support tickets.                                               */
/* ------------------------------------------------------------------ */

export function seedTickets(userId: string): SupportTicket[] {
  const msgs: Array<[SupportMessage, number]> = [
    [
      {
        id: "m1",
        author: "user",
        authorName: "Amara Okafor",
        body: "Hello — I have a question about my pending withdrawal. It's been a few hours and it still shows 'Pending'. Is that expected?",
        createdAt: toIso(1),
      },
      1,
    ],
    [
      {
        id: "m2",
        author: "support",
        authorName: "Meridian Support",
        body: "Hello Amara, thanks for reaching out. Withdrawals are typically reviewed within 24 hours. Yours is in the review queue now — you'll get a notification the moment it moves to processing.",
        createdAt: toIso(0),
      },
      0,
    ],
  ];

  return [
    {
      id: "ticket_1",
      number: "SUP-000123",
      userId,
      subject: "Withdrawal question",
      category: "Withdrawal",
      priority: "Normal",
      status: "Open",
      createdAt: toIso(1),
      updatedAt: toIso(0),
      messages: msgs.map(([m]) => m),
    },
  ];
}
