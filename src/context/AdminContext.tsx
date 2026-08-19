"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import type { AppNotification, TicketStatus, UserProfile } from "@/types";
import type { AccountState } from "@/services/account";
import {
  approveWithdrawal as svcApproveWithdrawal,
  buildInitialAdminState,
  makeActivity,
  markWithdrawalProcessing as svcMarkProcessing,
  platformMetrics,
  postAdjustment as svcPostAdjustment,
  rejectDeposit as svcRejectDeposit,
  rejectWithdrawal as svcRejectWithdrawal,
  replyToTicket as svcReplyToTicket,
  setTicketStatus as svcSetTicketStatus,
  setVerification as svcSetVerification,
  verifyDeposit as svcVerifyDeposit,
  type AdminActivity,
  type AdminNote,
  type AdminState,
  type ManagedUser,
  type PlatformMetrics,
} from "@/services/admin";
import { nextId } from "@/lib/ledger";
import { formatUsd } from "@/lib/format";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { ADMIN_IDENTITY } from "@/config/admin";

/**
 * Admin data store (PRD §60, §78, §86).
 *
 * The browser mirror of the operations backend. Every money-moving action is
 * applied through the pure ledger helpers in `services/admin`, so balances stay
 * DERIVED and each action is auditable. Each operator action also (a) notifies
 * the affected customer and (b) appends an entry to the activity log — the same
 * end-to-end effects a real backend would produce.
 */

type Action =
  | { kind: "approve-withdrawal"; userId: string; txId: string; actor: string }
  | { kind: "reject-withdrawal"; userId: string; txId: string; reason: string; actor: string }
  | { kind: "mark-processing"; userId: string; txId: string; actor: string }
  | { kind: "verify-deposit"; userId: string; txId: string; actor: string }
  | { kind: "reject-deposit"; userId: string; txId: string; reason: string; actor: string }
  | { kind: "adjust-balance"; userId: string; deltaUsd: number; reason: string; actor: string }
  | { kind: "set-verification"; userId: string; status: UserProfile["verificationStatus"]; actor: string }
  | { kind: "set-suspended"; userId: string; suspended: boolean; reason?: string; actor: string }
  | { kind: "reply-ticket"; userId: string; ticketId: string; body: string; status: TicketStatus; actor: string }
  | { kind: "set-ticket-status"; userId: string; ticketId: string; status: TicketStatus; actor: string }
  | { kind: "add-note"; userId: string; body: string; actor: string }
  | { kind: "reset" };

function mapAccount(state: AdminState, userId: string, fn: (a: AccountState) => AccountState): AdminState {
  return {
    ...state,
    users: state.users.map((mu) =>
      mu.account.user.id === userId ? { ...mu, account: fn(mu.account) } : mu,
    ),
  };
}

function mapManaged(state: AdminState, userId: string, fn: (mu: ManagedUser) => ManagedUser): AdminState {
  return { ...state, users: state.users.map((mu) => (mu.account.user.id === userId ? fn(mu) : mu)) };
}

function notify(account: AccountState, n: Omit<AppNotification, "id" | "userId" | "read" | "createdAt">): AccountState {
  return {
    ...account,
    notifications: [
      { id: nextId("notif"), userId: account.user.id, read: false, createdAt: new Date().toISOString(), ...n },
      ...account.notifications,
    ],
  };
}

function log(state: AdminState, activity: AdminActivity): AdminState {
  return { ...state, activity: [activity, ...state.activity] };
}

function findManaged(state: AdminState, userId: string): ManagedUser | undefined {
  return state.users.find((mu) => mu.account.user.id === userId);
}

function fullName(u: UserProfile): string {
  return `${u.firstName} ${u.lastName}`;
}

function reducer(state: AdminState, action: Action): AdminState {
  switch (action.kind) {
    case "approve-withdrawal": {
      const mu = findManaged(state, action.userId);
      const tx = mu?.account.transactions.find((t) => t.id === action.txId);
      if (!mu || !tx) return state;
      const next = mapAccount(state, action.userId, (a) =>
        notify(svcApproveWithdrawal(a, action.txId), {
          type: "withdrawal-completed",
          title: "Withdrawal approved",
          body: `Your withdrawal of ${formatUsd(Math.abs(tx.usdValue))} has been approved and is on its way.`,
          href: "/user/transactions",
        }),
      );
      return log(next, makeActivity(
        "Withdrawal approved",
        `Approved ${formatUsd(Math.abs(tx.usdValue))} withdrawal for ${fullName(mu.account.user)}`,
        action.actor,
        "gain",
      ));
    }

    case "reject-withdrawal": {
      const mu = findManaged(state, action.userId);
      const tx = mu?.account.transactions.find((t) => t.id === action.txId);
      if (!mu || !tx) return state;
      const next = mapAccount(state, action.userId, (a) =>
        notify(svcRejectWithdrawal(a, action.txId, action.reason), {
          type: "withdrawal-rejected",
          title: "Withdrawal declined",
          body: `Your withdrawal of ${formatUsd(Math.abs(tx.usdValue))} was declined: ${action.reason}. The funds remain in your wallet.`,
          href: "/user/transactions",
        }),
      );
      return log(next, makeActivity(
        "Withdrawal rejected",
        `Rejected ${formatUsd(Math.abs(tx.usdValue))} withdrawal for ${fullName(mu.account.user)} — ${action.reason}`,
        action.actor,
        "pending",
      ));
    }

    case "mark-processing": {
      const mu = findManaged(state, action.userId);
      const tx = mu?.account.transactions.find((t) => t.id === action.txId);
      if (!mu || !tx) return state;
      const next = mapAccount(state, action.userId, (a) =>
        notify(svcMarkProcessing(a, action.txId), {
          type: "withdrawal-requested",
          title: "Withdrawal in review",
          body: `Your withdrawal of ${formatUsd(Math.abs(tx.usdValue))} is now being processed by our operations team.`,
          href: "/user/transactions",
        }),
      );
      return log(next, makeActivity(
        "Withdrawal processing",
        `Marked ${formatUsd(Math.abs(tx.usdValue))} withdrawal as processing for ${fullName(mu.account.user)}`,
        action.actor,
        "info",
      ));
    }

    case "verify-deposit": {
      const mu = findManaged(state, action.userId);
      const tx = mu?.account.transactions.find((t) => t.id === action.txId);
      if (!mu || !tx) return state;
      const next = mapAccount(state, action.userId, (a) =>
        notify(svcVerifyDeposit(a, action.txId), {
          type: "deposit-confirmed",
          title: "Deposit confirmed",
          body: `Your deposit of ${formatUsd(Math.abs(tx.usdValue))} has been verified and credited to your wallet.`,
          href: "/user/transactions",
        }),
      );
      return log(next, makeActivity(
        "Deposit verified",
        `Verified ${formatUsd(Math.abs(tx.usdValue))} deposit for ${fullName(mu.account.user)}`,
        action.actor,
        "info",
      ));
    }

    case "reject-deposit": {
      const mu = findManaged(state, action.userId);
      const tx = mu?.account.transactions.find((t) => t.id === action.txId);
      if (!mu || !tx) return state;
      const next = mapAccount(state, action.userId, (a) =>
        notify(svcRejectDeposit(a, action.txId, action.reason), {
          type: "security-alert",
          title: "Deposit could not be verified",
          body: `We couldn't verify your deposit of ${formatUsd(Math.abs(tx.usdValue))}: ${action.reason}. Please contact support.`,
          href: "/user/support",
        }),
      );
      return log(next, makeActivity(
        "Deposit rejected",
        `Rejected ${formatUsd(Math.abs(tx.usdValue))} deposit for ${fullName(mu.account.user)} — ${action.reason}`,
        action.actor,
        "loss",
      ));
    }

    case "adjust-balance": {
      const mu = findManaged(state, action.userId);
      if (!mu) return state;
      const credit = action.deltaUsd >= 0;
      const next = mapAccount(state, action.userId, (a) =>
        notify(svcPostAdjustment(a, action.deltaUsd, action.reason), {
          type: "announcement",
          title: credit ? "Account credited" : "Account adjusted",
          body: `An operations ${credit ? "credit" : "debit"} of ${formatUsd(Math.abs(action.deltaUsd))} was applied to your account: ${action.reason}.`,
          href: "/user/transactions",
        }),
      );
      return log(next, makeActivity(
        credit ? "Balance credited" : "Balance debited",
        `${credit ? "Credited" : "Debited"} ${formatUsd(Math.abs(action.deltaUsd))} ${credit ? "to" : "from"} ${fullName(mu.account.user)} — ${action.reason}`,
        action.actor,
        credit ? "gain" : "loss",
      ));
    }

    case "set-verification": {
      const mu = findManaged(state, action.userId);
      if (!mu) return state;
      const verified = action.status === "verified";
      const next = mapAccount(state, action.userId, (a) =>
        notify(svcSetVerification(a, action.status), {
          type: verified ? "announcement" : "security-alert",
          title: verified ? "Identity verified" : "Verification updated",
          body: verified
            ? "Your identity has been verified. All account features are now available."
            : `Your verification status is now “${action.status}.”`,
          href: "/user/profile",
        }),
      );
      const toneMap: Record<UserProfile["verificationStatus"], AdminActivity["tone"]> = {
        verified: "info",
        pending: "pending",
        unverified: "neutral",
      };
      return log(next, makeActivity(
        "Verification updated",
        `Set ${fullName(mu.account.user)} to “${action.status}”`,
        action.actor,
        toneMap[action.status],
      ));
    }

    case "set-suspended": {
      const mu = findManaged(state, action.userId);
      if (!mu) return state;
      const next = mapManaged(state, action.userId, (m) => ({
        ...m,
        status: action.suspended ? "suspended" : "active",
        account: notify(m.account, {
          type: "security-alert",
          title: action.suspended ? "Account suspended" : "Account reinstated",
          body: action.suspended
            ? `Your account has been suspended${action.reason ? `: ${action.reason}` : "."}. Contact support for assistance.`
            : "Your account has been reinstated. Welcome back.",
          href: "/user/support",
        }),
      }));
      return log(next, makeActivity(
        action.suspended ? "Account suspended" : "Account reinstated",
        `${action.suspended ? "Suspended" : "Reinstated"} ${fullName(mu.account.user)}${action.reason ? ` — ${action.reason}` : ""}`,
        action.actor,
        action.suspended ? "loss" : "gain",
      ));
    }

    case "reply-ticket": {
      const mu = findManaged(state, action.userId);
      const ticket = mu?.account.tickets.find((t) => t.id === action.ticketId);
      if (!mu || !ticket) return state;
      const next = mapAccount(state, action.userId, (a) =>
        notify(svcReplyToTicket(a, action.ticketId, action.body, action.status, action.actor), {
          type: "support-response",
          title: "Support replied to your ticket",
          body: `New reply on “${ticket.subject}.”`,
          href: "/user/support",
        }),
      );
      return log(next, makeActivity(
        "Support reply sent",
        `Replied to ${ticket.number} (${fullName(mu.account.user)})`,
        action.actor,
        "info",
      ));
    }

    case "set-ticket-status": {
      const mu = findManaged(state, action.userId);
      const ticket = mu?.account.tickets.find((t) => t.id === action.ticketId);
      if (!mu || !ticket) return state;
      const resolved = action.status === "Resolved" || action.status === "Closed";
      const next = mapAccount(state, action.userId, (a) => {
        const updated = svcSetTicketStatus(a, action.ticketId, action.status);
        return resolved
          ? notify(updated, {
              type: "support-response",
              title: `Ticket ${action.status.toLowerCase()}`,
              body: `Your ticket “${ticket.subject}” was marked ${action.status.toLowerCase()}.`,
              href: "/user/support",
            })
          : updated;
      });
      return log(next, makeActivity(
        "Ticket updated",
        `Set ${ticket.number} to “${action.status}” (${fullName(mu.account.user)})`,
        action.actor,
        resolved ? "gain" : "info",
      ));
    }

    case "add-note": {
      const mu = findManaged(state, action.userId);
      if (!mu) return state;
      const note: AdminNote = {
        id: nextId("note"),
        author: action.actor,
        body: action.body,
        createdAt: new Date().toISOString(),
      };
      return mapManaged(state, action.userId, (m) => ({ ...m, notes: [note, ...m.notes] }));
    }

    case "reset":
      return buildInitialAdminState();

    default:
      return state;
  }
}

export interface AdminContextValue {
  state: AdminState;
  metrics: PlatformMetrics;
  approveWithdrawal: (userId: string, txId: string) => void;
  rejectWithdrawal: (userId: string, txId: string, reason: string) => void;
  markWithdrawalProcessing: (userId: string, txId: string) => void;
  verifyDeposit: (userId: string, txId: string) => void;
  rejectDeposit: (userId: string, txId: string, reason: string) => void;
  adjustBalance: (userId: string, deltaUsd: number, reason: string) => void;
  setVerification: (userId: string, status: UserProfile["verificationStatus"]) => void;
  setSuspended: (userId: string, suspended: boolean, reason?: string) => void;
  replyToTicket: (userId: string, ticketId: string, body: string, status: TicketStatus) => void;
  setTicketStatus: (userId: string, ticketId: string, status: TicketStatus) => void;
  addNote: (userId: string, body: string) => void;
  reset: () => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, buildInitialAdminState);
  const { admin } = useAdminAuth();

  // The acting operator's name is stamped on every audit entry. Falls back to
  // the seeded identity if the store is used outside an authenticated view.
  const actor = admin?.name ?? ADMIN_IDENTITY.name;

  const approveWithdrawal = useCallback(
    (userId: string, txId: string) => dispatch({ kind: "approve-withdrawal", userId, txId, actor }),
    [actor],
  );
  const rejectWithdrawal = useCallback(
    (userId: string, txId: string, reason: string) =>
      dispatch({ kind: "reject-withdrawal", userId, txId, reason, actor }),
    [actor],
  );
  const markWithdrawalProcessing = useCallback(
    (userId: string, txId: string) => dispatch({ kind: "mark-processing", userId, txId, actor }),
    [actor],
  );
  const verifyDeposit = useCallback(
    (userId: string, txId: string) => dispatch({ kind: "verify-deposit", userId, txId, actor }),
    [actor],
  );
  const rejectDeposit = useCallback(
    (userId: string, txId: string, reason: string) =>
      dispatch({ kind: "reject-deposit", userId, txId, reason, actor }),
    [actor],
  );
  const adjustBalance = useCallback(
    (userId: string, deltaUsd: number, reason: string) =>
      dispatch({ kind: "adjust-balance", userId, deltaUsd, reason, actor }),
    [actor],
  );
  const setVerification = useCallback(
    (userId: string, status: UserProfile["verificationStatus"]) =>
      dispatch({ kind: "set-verification", userId, status, actor }),
    [actor],
  );
  const setSuspended = useCallback(
    (userId: string, suspended: boolean, reason?: string) =>
      dispatch({ kind: "set-suspended", userId, suspended, reason, actor }),
    [actor],
  );
  const replyToTicket = useCallback(
    (userId: string, ticketId: string, body: string, status: TicketStatus) =>
      dispatch({ kind: "reply-ticket", userId, ticketId, body, status, actor }),
    [actor],
  );
  const setTicketStatus = useCallback(
    (userId: string, ticketId: string, status: TicketStatus) =>
      dispatch({ kind: "set-ticket-status", userId, ticketId, status, actor }),
    [actor],
  );
  const addNote = useCallback(
    (userId: string, body: string) => dispatch({ kind: "add-note", userId, body, actor }),
    [actor],
  );
  const reset = useCallback(() => dispatch({ kind: "reset" }), []);

  const value = useMemo<AdminContextValue>(
    () => ({
      state,
      metrics: platformMetrics(state),
      approveWithdrawal,
      rejectWithdrawal,
      markWithdrawalProcessing,
      verifyDeposit,
      rejectDeposit,
      adjustBalance,
      setVerification,
      setSuspended,
      replyToTicket,
      setTicketStatus,
      addNote,
      reset,
    }),
    [
      state,
      approveWithdrawal,
      rejectWithdrawal,
      markWithdrawalProcessing,
      verifyDeposit,
      rejectDeposit,
      adjustBalance,
      setVerification,
      setSuspended,
      replyToTicket,
      setTicketStatus,
      addNote,
      reset,
    ],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within an AdminProvider");
  return ctx;
}
