/**
 * Meridian domain model (PRD §41–§44).
 *
 * These types describe the shape of data as it would arrive from a real
 * backend. The demo data layer in `src/data` and services in `src/services`
 * implement a ledger-based accounting model against these types so that the
 * UI never invents or mutates financial figures directly.
 */

export type ISODate = string;

export type AssetSymbol =
  | "USD"
  | "BTC"
  | "ETH"
  | "USDT"
  | "SOL"
  | "XRP"
  | "USDC"
  | "BNB"
  | "TRX"
  | "LTC";

export type AssetKind = "fiat" | "crypto" | "stablecoin";

export interface Asset {
  symbol: AssetSymbol;
  name: string;
  kind: AssetKind;
  decimals: number;
  networks?: string[];
}

export type RiskLevel = "Conservative" | "Moderate" | "Balanced" | "Growth" | "High";

export type ReturnFrequency = "Daily" | "Weekly" | "Monthly" | "At Maturity";

export type ReturnType = "fixed" | "percentage" | "periodic" | "variable";

export interface InvestmentPlan {
  id: string;
  name: string;
  tagline: string;
  description: string;
  riskLevel: RiskLevel;
  returnType: ReturnType;
  /** Projected periodic/total rate as a decimal fraction, e.g. 0.012 = 1.2%. */
  projectedRate: number;
  returnFrequency: ReturnFrequency;
  /** Duration of the investment in days. */
  durationDays: number;
  minInvestment: number;
  maxInvestment: number | null;
  /** Days during which funds cannot be withdrawn early. */
  lockPeriodDays: number;
  /** Platform fee as a decimal fraction of principal. */
  feeRate: number;
  earlyWithdrawal: "not-allowed" | "penalty" | "allowed";
  earlyWithdrawalPenaltyRate?: number;
  eligibility: string;
  status: "active" | "paused" | "closed";
  disclosure: string;
  highlights: string[];
}

export type InvestmentStatus =
  | "Pending"
  | "Active"
  | "Matured"
  | "Cancelled"
  | "Completed"
  | "Suspended";

export interface Investment {
  id: string;
  userId: string;
  planId: string;
  planName: string;
  asset: AssetSymbol;
  principalAmount: number;
  startDate: ISODate;
  maturityDate: ISODate;
  returnType: ReturnType;
  projectedReturn: number;
  realizedReturn: number;
  fees: number;
  status: InvestmentStatus;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export type TransactionType =
  | "Deposit"
  | "Withdrawal"
  | "Investment"
  | "Investment return"
  | "Exchange"
  | "Fee"
  | "Referral reward"
  | "Adjustment";

export type TransactionStatus =
  | "Pending"
  | "Processing"
  | "Completed"
  | "Failed"
  | "Rejected"
  | "Cancelled";

export interface Transaction {
  id: string;
  reference: string;
  userId: string;
  type: TransactionType;
  status: TransactionStatus;
  asset: AssetSymbol;
  amount: number;
  /** USD value at time of transaction, for portfolio math. */
  usdValue: number;
  network?: string;
  fee?: number;
  createdAt: ISODate;
  blockchainTxHash?: string;
  explorerUrl?: string;
  note?: string;
}

/**
 * Immutable double-entry-style ledger entry (PRD §42, §78).
 * Balances are DERIVED by summing entries — never stored as a mutable number.
 */
export interface LedgerEntry {
  id: string;
  userId: string;
  transactionId: string;
  asset: AssetSymbol;
  /** Signed amount in the asset's units. Positive = credit, negative = debit. */
  delta: number;
  reason: TransactionType;
  createdAt: ISODate;
}

export interface WalletBalance {
  asset: AssetSymbol;
  available: number;
  /** Reserved for pending withdrawals / active investments. */
  reserved: number;
  usdValue: number;
}

export type DepositMethodKind = "crypto" | "bank" | "paypal";

export interface DepositMethod {
  id: string;
  kind: DepositMethodKind;
  asset: AssetSymbol | "USD";
  label: string;
  network?: string;
  provider?: string;
  minimumUsd: number;
  feeLabel: string;
  address?: string;
}

export type DepositStatus =
  | "Awaiting Payment"
  | "Payment Detected"
  | "Confirming"
  | "Completed"
  | "Failed"
  | "Expired"
  | "Rejected";

export type WithdrawalStatus =
  | "Pending"
  | "Processing"
  | "Completed"
  | "Failed"
  | "Rejected";

export interface ExchangeQuote {
  id: string;
  from: AssetSymbol;
  to: AssetSymbol;
  fromAmount: number;
  toAmount: number;
  rate: number;
  platformFee: number;
  networkFee: number;
  /** Epoch ms after which the quote is stale and cannot be executed. */
  expiresAt: number;
  createdAt: number;
}

export type NotificationType =
  | "deposit-received"
  | "deposit-confirmed"
  | "withdrawal-requested"
  | "withdrawal-completed"
  | "withdrawal-rejected"
  | "investment-created"
  | "investment-matured"
  | "return-credited"
  | "security-alert"
  | "support-response"
  | "announcement";

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  createdAt: ISODate;
  href?: string;
}

export type TicketStatus = "Open" | "Pending" | "Resolved" | "Closed";
export type TicketPriority = "Low" | "Normal" | "High";
export type TicketCategory =
  | "Account"
  | "Deposit"
  | "Withdrawal"
  | "Investment"
  | "Exchange"
  | "Other";

export interface SupportMessage {
  id: string;
  author: "user" | "support";
  authorName: string;
  body: string;
  createdAt: ISODate;
}

export interface SupportTicket {
  id: string;
  number: string;
  userId: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: ISODate;
  updatedAt: ISODate;
  messages: SupportMessage[];
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string;
  country: string;
  avatarUrl?: string;
  verificationStatus: "unverified" | "pending" | "verified";
  twoFactorEnabled: boolean;
  createdAt: ISODate;
  referralCode: string;
}

export interface MarketAsset {
  symbol: string;
  name: string;
  coingeckoId?: string;
  price: number;
  change24h: number;
  high24h?: number;
  low24h?: number;
  volume24h?: number;
  /** Sparkline points (recent prices) for mini charts. */
  spark?: number[];
  kind: "crypto" | "forex" | "commodity";
  live?: boolean;
}

export interface EconomicEvent {
  id: string;
  time: ISODate;
  country: string;
  currency: string;
  event: string;
  importance: "low" | "medium" | "high";
  previous?: string;
  forecast?: string;
  actual?: string;
}

export interface PortfolioPoint {
  t: ISODate;
  portfolio: number;
  deposits: number;
  withdrawals: number;
}

export type ChartRange = "1D" | "7D" | "1M" | "3M" | "6M" | "1Y" | "ALL";

export interface DashboardMetrics {
  walletBalanceUsd: number;
  totalEarnedUsd: number;
  activeInvestmentUsd: number;
  totalWithdrawnUsd: number;
  totalDepositedUsd: number;
  currentPlan: string | null;
  lastDepositUsd: number;
  pendingWithdrawalUsd: number;
  referralBonusUsd: number;
}

/** Standard result envelope so the UI can render success/error uniformly. */
export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: string };
