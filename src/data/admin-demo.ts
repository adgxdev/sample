import type {
  AppNotification,
  AssetSymbol,
  LedgerEntry,
  SupportMessage,
  SupportTicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  Transaction,
  TransactionStatus,
  TransactionType,
  UserProfile,
} from "@/types";
import { buildLedgerEntries, makeReference } from "@/lib/ledger";
import { buildInitialAccount, type AccountState } from "@/services/account";
import type { SeedInvestment } from "@/data/demo";
import type { AccountStatus, AdminActivity, AdminNote, ManagedUser } from "@/services/admin";

/**
 * Multi-user demo seed for the admin control center.
 *
 * Each managed user owns a complete `AccountState` — the same shape the customer
 * app uses — so the operator's every figure is DERIVED (via the account
 * services) rather than stored. Only `Completed` transactions post to the
 * ledger; `Pending`/`Processing` items are holds awaiting an operator decision,
 * which is exactly what populates the withdrawal/deposit queues below.
 *
 * In production this comes from a real database with server-enforced roles.
 */

/* ------------------------------------------------------------------ */
/* Builders                                                           */
/* ------------------------------------------------------------------ */

function iso(daysAgo: number, hour = 10, minute = 15): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

interface TxSpec {
  type: TransactionType;
  status: TransactionStatus;
  asset: AssetSymbol;
  /** Signed amount in asset units (negative = debit). */
  amount: number;
  usdValue: number;
  daysAgo: number;
  network?: string;
  fee?: number;
  note?: string;
  blockchainTxHash?: string;
}

interface UserSpec {
  profile: UserProfile;
  status?: AccountStatus;
  flags?: string[];
  notes?: AdminNote[];
  txs: TxSpec[];
  investments?: SeedInvestment[];
  tickets?: SupportTicket[];
  notifications?: AppNotification[];
}

function buildTransactions(userId: string, specs: TxSpec[]): Transaction[] {
  return specs
    .map((s, i) => ({
      id: `tx_${userId}_${i}`,
      reference: makeReference(),
      userId,
      type: s.type,
      status: s.status,
      asset: s.asset,
      amount: s.amount,
      usdValue: s.usdValue,
      network: s.network,
      fee: s.fee,
      note: s.note,
      blockchainTxHash: s.blockchainTxHash,
      createdAt: iso(s.daysAgo),
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/** Ledger from the settled transactions only — mirrors the runtime rule. */
function buildLedger(userId: string, txs: Transaction[]): LedgerEntry[] {
  const entries: LedgerEntry[] = [];
  for (const tx of txs) {
    if (tx.status !== "Completed") continue;
    entries.push(
      ...buildLedgerEntries(
        tx.id,
        { userId, type: tx.type, entries: [{ asset: tx.asset, delta: tx.amount }] },
        tx.createdAt,
      ),
    );
  }
  return entries;
}

function buildManagedUser(spec: UserSpec): ManagedUser {
  const userId = spec.profile.id;
  const transactions = buildTransactions(userId, spec.txs);
  const account: AccountState = {
    user: spec.profile,
    ledger: buildLedger(userId, transactions),
    transactions,
    investments: spec.investments ?? [],
    notifications: (spec.notifications ?? []).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
    tickets: spec.tickets ?? [],
  };
  return {
    account,
    status: spec.status ?? "active",
    lastActiveAt: transactions[0]?.createdAt ?? iso(30),
    flags: spec.flags ?? [],
    notes: spec.notes ?? [],
  };
}

function mkTicket(
  userId: string,
  authorName: string,
  input: {
    id: string;
    number: string;
    subject: string;
    category: TicketCategory;
    priority: TicketPriority;
    status: TicketStatus;
    openedDaysAgo: number;
    messages: Array<{ author: "user" | "support"; name: string; body: string; daysAgo: number }>;
  },
): SupportTicket {
  const messages: SupportMessage[] = input.messages.map((m, i) => ({
    id: `${input.id}_m${i}`,
    author: m.author,
    authorName: m.name,
    body: m.body,
    createdAt: iso(m.daysAgo),
  }));
  return {
    id: input.id,
    number: input.number,
    userId,
    subject: input.subject,
    category: input.category,
    priority: input.priority,
    status: input.status,
    createdAt: iso(input.openedDaysAgo),
    updatedAt: messages[messages.length - 1]?.createdAt ?? iso(input.openedDaysAgo),
    messages,
  };
}

function investment(input: Partial<SeedInvestment> & Pick<SeedInvestment, "id" | "planId" | "planName" | "principalAmount" | "status">): SeedInvestment {
  const startAgo = input.startDate ? 0 : 20;
  return {
    asset: "USD",
    startDate: input.startDate ?? iso(startAgo),
    maturityDate: input.maturityDate ?? iso(-10),
    projectedReturn: input.projectedReturn ?? 0,
    realizedReturn: input.realizedReturn ?? 0,
    fees: input.fees ?? 0,
    createdAt: input.createdAt ?? input.startDate ?? iso(startAgo),
    ...input,
  } as SeedInvestment;
}

/* ------------------------------------------------------------------ */
/* Demo profiles                                                      */
/* ------------------------------------------------------------------ */

function profile(input: Partial<UserProfile> & Pick<UserProfile, "id" | "firstName" | "lastName" | "username" | "email" | "country">): UserProfile {
  return {
    phone: "+1 (555) 000-0000",
    avatarUrl: undefined,
    verificationStatus: "verified",
    twoFactorEnabled: false,
    createdAt: iso(120),
    referralCode: input.username.slice(0, 5).toUpperCase() + "42",
    ...input,
  };
}

/* ------------------------------------------------------------------ */
/* The managed users                                                  */
/* ------------------------------------------------------------------ */

export function seedManagedUsers(): ManagedUser[] {
  // Amara mirrors the customer-app demo user exactly, so what an operator sees
  // for her matches the dashboard you get when you sign in as the demo user.
  const amaraAccount = buildInitialAccount();
  const amara: ManagedUser = {
    account: amaraAccount,
    status: "active",
    lastActiveAt: amaraAccount.transactions[0]?.createdAt ?? iso(0),
    flags: [],
    notes: [
      {
        id: "note_amara_1",
        author: "Jordan Reyes",
        body: "Long-standing verified customer. Withdrawal cadence is normal.",
        createdAt: iso(6),
      },
    ],
  };

  const daniel = buildManagedUser({
    profile: profile({
      id: "user_daniel",
      firstName: "Daniel",
      lastName: "Cruz",
      username: "dcruz",
      email: "daniel.cruz@example.com",
      country: "United States",
      phone: "+1 (555) 233-9910",
      twoFactorEnabled: true,
      createdAt: iso(96),
    }),
    txs: [
      { type: "Deposit", status: "Completed", asset: "USD", amount: 8000, usdValue: 8000, daysAgo: 40, note: "Bank transfer · Provider: SecurePay" },
      { type: "Deposit", status: "Completed", asset: "BTC", amount: 0.03, usdValue: 1795.28, daysAgo: 25, network: "Bitcoin", blockchainTxHash: "7a1b2c3d4e5f60718293a4b5c6d7e8f9a0b1c2d3", note: "On-chain deposit" },
      { type: "Investment", status: "Completed", asset: "USD", amount: -5000, usdValue: 5000, daysAgo: 20, note: "Classic plan · principal (active)" },
      { type: "Investment return", status: "Completed", asset: "USD", amount: 150, usdValue: 150, daysAgo: 6, note: "Classic plan · return credited" },
      { type: "Withdrawal", status: "Pending", asset: "USD", amount: -900, usdValue: 900, daysAgo: 1, fee: 10.5, note: "Withdrawal to bank account · awaiting review" },
      { type: "Deposit", status: "Pending", asset: "USDT", amount: 1500, usdValue: 1500, daysAgo: 0, network: "TRC-20", blockchainTxHash: "b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1", note: "Stablecoin deposit · payment detected, awaiting verification" },
    ],
    investments: [
      investment({ id: "inv_daniel_1", planId: "plan_classic", planName: "Classic", principalAmount: 5000, status: "Active", startDate: iso(20), maturityDate: iso(-10), projectedReturn: 780, realizedReturn: 150, fees: 62.5, createdAt: iso(20) }),
    ],
    tickets: [
      mkTicket("user_daniel", "Daniel Cruz", {
        id: "ticket_daniel_1",
        number: "SUP-000144",
        subject: "How long does bank withdrawal take?",
        category: "Withdrawal",
        priority: "Normal",
        status: "Open",
        openedDaysAgo: 1,
        messages: [
          { author: "user", name: "Daniel Cruz", body: "I submitted a $900 withdrawal to my bank. Roughly when should I expect it?", daysAgo: 1 },
        ],
      }),
    ],
  });

  const mei = buildManagedUser({
    profile: profile({
      id: "user_mei",
      firstName: "Mei",
      lastName: "Lin",
      username: "meilin",
      email: "mei.lin@example.com",
      country: "Singapore",
      phone: "+65 8123 4455",
      verificationStatus: "pending",
      createdAt: iso(9),
    }),
    flags: ["KYC documents under review"],
    txs: [
      { type: "Deposit", status: "Completed", asset: "USD", amount: 1200, usdValue: 1200, daysAgo: 8, note: "Card deposit · Provider: SecurePay" },
      { type: "Deposit", status: "Pending", asset: "ETH", amount: 0.5, usdValue: 1607.7, daysAgo: 0, network: "ERC-20", blockchainTxHash: "c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2", note: "On-chain deposit · awaiting verification" },
    ],
    tickets: [
      mkTicket("user_mei", "Mei Lin", {
        id: "ticket_mei_1",
        number: "SUP-000151",
        subject: "Identity verification pending",
        category: "Account",
        priority: "High",
        status: "Open",
        openedDaysAgo: 2,
        messages: [
          { author: "user", name: "Mei Lin", body: "I uploaded my ID two days ago but my account still shows unverified. Can you check?", daysAgo: 2 },
        ],
      }),
    ],
  });

  const tobias = buildManagedUser({
    profile: profile({
      id: "user_tobias",
      firstName: "Tobias",
      lastName: "Meyer",
      username: "tmeyer",
      email: "tobias.meyer@example.com",
      country: "Germany",
      phone: "+49 151 2233 4455",
      twoFactorEnabled: true,
      createdAt: iso(140),
    }),
    notes: [
      { id: "note_tobias_1", author: "Jordan Reyes", body: "High-value client. Large withdrawals require a second reviewer.", createdAt: iso(3) },
    ],
    txs: [
      { type: "Deposit", status: "Completed", asset: "USD", amount: 50000, usdValue: 50000, daysAgo: 70, note: "Wire transfer · Provider: SecurePay" },
      { type: "Deposit", status: "Completed", asset: "USD", amount: 25000, usdValue: 25000, daysAgo: 40, note: "Wire transfer · Provider: SecurePay" },
      { type: "Investment", status: "Completed", asset: "USD", amount: -30000, usdValue: 30000, daysAgo: 35, note: "Advanced plan · principal (active)" },
      { type: "Investment return", status: "Completed", asset: "USD", amount: 1830, usdValue: 1830, daysAgo: 5, note: "Advanced plan · return credited" },
      { type: "Withdrawal", status: "Completed", asset: "USD", amount: -2000, usdValue: 2000, daysAgo: 20, note: "Withdrawn to bank account" },
      { type: "Withdrawal", status: "Processing", asset: "USD", amount: -5000, usdValue: 5000, daysAgo: 2, fee: 51.5, note: "Withdrawal to bank account · in review" },
    ],
    investments: [
      investment({ id: "inv_tobias_1", planId: "plan_advanced", planName: "Advanced", principalAmount: 30000, status: "Active", startDate: iso(35), maturityDate: iso(-55), projectedReturn: 5490, realizedReturn: 1830, fees: 450, createdAt: iso(35) }),
    ],
    tickets: [
      mkTicket("user_tobias", "Tobias Meyer", {
        id: "ticket_tobias_1",
        number: "SUP-000138",
        subject: "Confirming large withdrawal",
        category: "Withdrawal",
        priority: "High",
        status: "Pending",
        openedDaysAgo: 2,
        messages: [
          { author: "user", name: "Tobias Meyer", body: "I've requested a $5,000 withdrawal. Please confirm it's being processed.", daysAgo: 2 },
          { author: "support", name: "Meridian Support", body: "Thanks Tobias — it's in review with our operations team and will be confirmed shortly.", daysAgo: 1 },
        ],
      }),
    ],
  });

  const sofia = buildManagedUser({
    profile: profile({
      id: "user_sofia",
      firstName: "Sofia",
      lastName: "Rossi",
      username: "srossi",
      email: "sofia.rossi@example.com",
      country: "Italy",
      phone: "+39 320 112 3344",
      verificationStatus: "unverified",
      createdAt: iso(3),
    }),
    flags: ["New account", "Email not yet verified"],
    txs: [
      { type: "Deposit", status: "Pending", asset: "USD", amount: 500, usdValue: 500, daysAgo: 0, note: "Card deposit · awaiting verification" },
    ],
    tickets: [
      mkTicket("user_sofia", "Sofia Rossi", {
        id: "ticket_sofia_1",
        number: "SUP-000153",
        subject: "Deposit not showing",
        category: "Deposit",
        priority: "Normal",
        status: "Open",
        openedDaysAgo: 0,
        messages: [
          { author: "user", name: "Sofia Rossi", body: "I made a $500 card deposit but my balance is still zero. Help please!", daysAgo: 0 },
        ],
      }),
    ],
  });

  const marcus = buildManagedUser({
    profile: profile({
      id: "user_marcus",
      firstName: "Marcus",
      lastName: "Bell",
      username: "mbell",
      email: "marcus.bell@example.com",
      country: "United Kingdom",
      phone: "+44 7700 900123",
      createdAt: iso(200),
    }),
    status: "suspended",
    flags: ["Unusual login pattern", "Manual review — account suspended"],
    notes: [
      { id: "note_marcus_1", author: "Jordan Reyes", body: "Suspended pending review after multiple failed logins from new locations.", createdAt: iso(4) },
    ],
    txs: [
      { type: "Deposit", status: "Completed", asset: "USD", amount: 10000, usdValue: 10000, daysAgo: 90, note: "Bank transfer · Provider: SecurePay" },
      { type: "Investment", status: "Completed", asset: "USD", amount: -4000, usdValue: 4000, daysAgo: 60, note: "Classic plan · principal allocated" },
      { type: "Investment", status: "Completed", asset: "USD", amount: 4000, usdValue: 4000, daysAgo: 30, note: "Classic plan · principal returned at maturity" },
      { type: "Investment return", status: "Completed", asset: "USD", amount: 250, usdValue: 250, daysAgo: 30, note: "Classic plan · return credited" },
      { type: "Withdrawal", status: "Completed", asset: "USD", amount: -3000, usdValue: 3000, daysAgo: 25, note: "Withdrawn to bank account" },
    ],
    investments: [
      investment({ id: "inv_marcus_1", planId: "plan_classic", planName: "Classic", principalAmount: 4000, status: "Matured", startDate: iso(60), maturityDate: iso(30), projectedReturn: 250, realizedReturn: 250, fees: 50, createdAt: iso(60) }),
    ],
  });

  return [amara, daniel, mei, tobias, sofia, marcus];
}

/* ------------------------------------------------------------------ */
/* Seed audit log                                                     */
/* ------------------------------------------------------------------ */

export function seedAdminActivity(): AdminActivity[] {
  const mk = (
    id: string,
    action: string,
    detail: string,
    tone: AdminActivity["tone"],
    daysAgo: number,
    hour = 11,
  ): AdminActivity => ({
    id,
    action,
    detail,
    actor: "Jordan Reyes",
    tone,
    createdAt: iso(daysAgo, hour),
  });

  return [
    mk("act_seed_1", "Withdrawal approved", "Approved $2,000 withdrawal for Tobias Meyer", "gain", 20, 14),
    mk("act_seed_2", "Deposit verified", "Verified 500 USDT deposit for Amara Okafor", "info", 12, 9),
    mk("act_seed_3", "Account suspended", "Suspended Marcus Bell pending security review", "loss", 4, 16),
    mk("act_seed_4", "KYC verified", "Approved identity verification for Daniel Cruz", "info", 30, 10),
    mk("act_seed_5", "Withdrawal rejected", "Rejected a duplicate $750 withdrawal for Marcus Bell", "pending", 26, 13),
  ];
}
