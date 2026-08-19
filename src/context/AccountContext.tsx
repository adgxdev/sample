"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import type {
  AppNotification,
  AssetSymbol,
  SupportMessage,
  SupportTicket,
  Transaction,
  TransactionType,
} from "@/types";
import {
  buildInitialAccount,
  currentRates,
  dashboardMetrics,
  portfolioSeries,
  totalPortfolioUsd,
  walletBalances,
  type AccountState,
} from "@/services/account";
import { buildLedgerEntries, makeReference, nextId } from "@/lib/ledger";
import type { SeedInvestment } from "@/data/demo";

/**
 * Client-side account store.
 *
 * This is the browser mirror of the backend: it holds the ledger and derives
 * every balance/metric through the same service functions the server uses. UI
 * components read derived values and dispatch intents — they never mutate money
 * directly (PRD §60, §78). A production build would replace this reducer with
 * authenticated API calls, but the derivation logic stays identical.
 */

interface PostTxInput {
  type: TransactionType;
  status?: Transaction["status"];
  asset: AssetSymbol;
  /** Signed amount in asset units (negative = debit). */
  amount: number;
  usdValue: number;
  network?: string;
  fee?: number;
  note?: string;
  blockchainTxHash?: string;
}

type Action =
  | { kind: "post-transactions"; txs: PostTxInput[] }
  | { kind: "add-investment"; investment: SeedInvestment; principalTx: PostTxInput }
  | { kind: "mark-read"; id: string }
  | { kind: "mark-all-read" }
  | { kind: "push-notification"; notification: AppNotification }
  | { kind: "add-ticket"; ticket: SupportTicket }
  | { kind: "add-message"; ticketId: string; message: SupportMessage }
  | { kind: "toggle-2fa"; enabled: boolean }
  | { kind: "update-profile"; patch: Partial<AccountState["user"]> }
  | { kind: "reset" };

function applyTxs(state: AccountState, inputs: PostTxInput[]): AccountState {
  const now = new Date().toISOString();
  const newTxs: Transaction[] = [];
  const newLedger = [...state.ledger];

  for (const input of inputs) {
    const txId = nextId("tx");
    const tx: Transaction = {
      id: txId,
      reference: makeReference(),
      userId: state.user.id,
      type: input.type,
      status: input.status ?? "Completed",
      asset: input.asset,
      amount: input.amount,
      usdValue: input.usdValue,
      network: input.network,
      fee: input.fee,
      note: input.note,
      blockchainTxHash: input.blockchainTxHash,
      createdAt: now,
    };
    newTxs.push(tx);
    // Only settled transactions post to the ledger. Pending items are holds.
    if (tx.status === "Completed") {
      newLedger.push(
        ...buildLedgerEntries(
          txId,
          { userId: state.user.id, type: tx.type, entries: [{ asset: tx.asset, delta: tx.amount }] },
          now,
        ),
      );
    }
  }

  return {
    ...state,
    ledger: newLedger,
    transactions: [...newTxs, ...state.transactions],
  };
}

function reducer(state: AccountState, action: Action): AccountState {
  switch (action.kind) {
    case "post-transactions":
      return applyTxs(state, action.txs);
    case "add-investment": {
      const withTx = applyTxs(state, [action.principalTx]);
      return { ...withTx, investments: [action.investment, ...withTx.investments] };
    }
    case "mark-read":
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.id ? { ...n, read: true } : n,
        ),
      };
    case "mark-all-read":
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) };
    case "push-notification":
      return { ...state, notifications: [action.notification, ...state.notifications] };
    case "add-ticket":
      return { ...state, tickets: [action.ticket, ...state.tickets] };
    case "add-message":
      return {
        ...state,
        tickets: state.tickets.map((t) =>
          t.id === action.ticketId
            ? { ...t, messages: [...t.messages, action.message], updatedAt: action.message.createdAt }
            : t,
        ),
      };
    case "toggle-2fa":
      return { ...state, user: { ...state.user, twoFactorEnabled: action.enabled } };
    case "update-profile":
      return { ...state, user: { ...state.user, ...action.patch } };
    case "reset":
      return buildInitialAccount();
    default:
      return state;
  }
}

export interface AccountContextValue {
  state: AccountState;
  rates: Partial<Record<AssetSymbol, number>>;
  metrics: ReturnType<typeof dashboardMetrics>;
  wallet: ReturnType<typeof walletBalances>;
  totalUsd: number;
  unread: number;
  postTransactions: (txs: PostTxInput[]) => void;
  addInvestment: (investment: SeedInvestment, principalTx: PostTxInput) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  pushNotification: (n: AppNotification) => void;
  addTicket: (t: SupportTicket) => void;
  addMessage: (ticketId: string, m: SupportMessage) => void;
  toggle2fa: (enabled: boolean) => void;
  updateProfile: (patch: Partial<AccountState["user"]>) => void;
  reset: () => void;
}

const AccountContext = createContext<AccountContextValue | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, buildInitialAccount);

  const postTransactions = useCallback((txs: PostTxInput[]) => dispatch({ kind: "post-transactions", txs }), []);
  const addInvestment = useCallback(
    (investment: SeedInvestment, principalTx: PostTxInput) =>
      dispatch({ kind: "add-investment", investment, principalTx }),
    [],
  );
  const markRead = useCallback((id: string) => dispatch({ kind: "mark-read", id }), []);
  const markAllRead = useCallback(() => dispatch({ kind: "mark-all-read" }), []);
  const pushNotification = useCallback((n: AppNotification) => dispatch({ kind: "push-notification", notification: n }), []);
  const addTicket = useCallback((t: SupportTicket) => dispatch({ kind: "add-ticket", ticket: t }), []);
  const addMessage = useCallback(
    (ticketId: string, m: SupportMessage) => dispatch({ kind: "add-message", ticketId, message: m }),
    [],
  );
  const toggle2fa = useCallback((enabled: boolean) => dispatch({ kind: "toggle-2fa", enabled }), []);
  const updateProfile = useCallback((patch: Partial<AccountState["user"]>) => dispatch({ kind: "update-profile", patch }), []);
  const reset = useCallback(() => dispatch({ kind: "reset" }), []);

  const value = useMemo<AccountContextValue>(() => {
    return {
      state,
      rates: currentRates(),
      metrics: dashboardMetrics(state),
      wallet: walletBalances(state),
      totalUsd: totalPortfolioUsd(state),
      unread: state.notifications.filter((n) => !n.read).length,
      postTransactions,
      addInvestment,
      markRead,
      markAllRead,
      pushNotification,
      addTicket,
      addMessage,
      toggle2fa,
      updateProfile,
      reset,
    };
  }, [state, postTransactions, addInvestment, markRead, markAllRead, pushNotification, addTicket, addMessage, toggle2fa, updateProfile, reset]);

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountContextValue {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount must be used within an AccountProvider");
  return ctx;
}
