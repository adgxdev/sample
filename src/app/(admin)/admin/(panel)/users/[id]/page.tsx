"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { StatCard } from "@/components/dashboard/StatCard";
import { Avatar } from "@/components/dashboard/Avatar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Table, THead, TH, TR, TD } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Textarea, Select } from "@/components/ui/Input";
import { Dropdown } from "@/components/ui/Dropdown";
import { CopyButton } from "@/components/ui/CopyButton";
import { Icon } from "@/components/icons/Icon";
import { ReasonModal } from "@/components/admin/ReasonModal";
import { useAdmin } from "@/context/AdminContext";
import { useToast } from "@/context/ToastContext";
import { findUser, userWallet, userMetrics, userPortfolioUsd, userOpenCounts } from "@/services/admin";
import type { SeedInvestment } from "@/data/demo";
import type { UserProfile } from "@/types";
import {
  formatUsd,
  formatAsset,
  formatDate,
  formatDateTime,
  relativeTime,
  truncateMiddle,
} from "@/lib/format";
import { TX_ICON, TX_ICON_TONE, txDirection, DIRECTION_SIGN, DIRECTION_TEXT } from "@/lib/tx-display";
import { cn } from "@/lib/cn";

type Section = "activity" | "investments" | "support" | "notes";

const VERIFY_TONE = {
  verified: "gain",
  pending: "pending",
  unverified: "neutral",
} as const;

const VERIFY_OPTIONS: { value: UserProfile["verificationStatus"]; label: string }[] = [
  { value: "verified", label: "Mark verified" },
  { value: "pending", label: "Move to KYC review" },
  { value: "unverified", label: "Reset to unverified" },
];

export default function AdminUserDetailPage() {
  const params = useParams<{ id: string }>();
  const userId = params.id;
  const { state, adjustBalance, setVerification, setSuspended } = useAdmin();
  const { success, info } = useToast();

  const [section, setSection] = useState<Section>("activity");
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [suspendOpen, setSuspendOpen] = useState(false);

  const mu = findUser(state, userId);

  if (!mu) {
    return (
      <div>
        <PageHeading title="User" description="This account could not be found." />
        <EmptyState
          icon={<Icon.User size={24} />}
          title="User not found"
          description="The account may have been removed, or the link is out of date."
          action={
            <Link href="/admin/users">
              <Button variant="secondary">Back to users</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const u = mu.account.user;
  const wallet = userWallet(mu);
  const metrics = userMetrics(mu);
  const portfolio = userPortfolioUsd(mu);
  const counts = userOpenCounts(mu);
  const suspended = mu.status === "suspended";

  const transactions = mu.account.transactions;
  const investments = mu.account.investments;
  const tickets = mu.account.tickets;
  const notes = mu.notes;

  function onVerify(status: UserProfile["verificationStatus"]) {
    if (status === u.verificationStatus) return;
    setVerification(userId, status);
    success("Verification updated", `${u.firstName} is now “${status}.” Customer notified.`);
  }

  function onAdjust(deltaUsd: number, reason: string) {
    adjustBalance(userId, deltaUsd, reason);
    const credit = deltaUsd >= 0;
    success(
      credit ? "Account credited" : "Account debited",
      `${credit ? "Credited" : "Debited"} ${formatUsd(Math.abs(deltaUsd))} ${credit ? "to" : "from"} ${u.firstName}. Posted to the ledger.`,
    );
    setAdjustOpen(false);
  }

  function onSuspendConfirm(reason: string) {
    setSuspended(userId, true, reason);
    info("Account suspended", `${u.firstName}'s account is suspended. Customer notified.`);
    setSuspendOpen(false);
  }

  function onReactivate() {
    setSuspended(userId, false);
    success("Account reinstated", `${u.firstName}'s account is active again.`);
  }

  const sections: { key: Section; label: string; count: number }[] = [
    { key: "activity", label: "Activity", count: transactions.length },
    { key: "investments", label: "Investments", count: investments.length },
    { key: "support", label: "Support", count: tickets.length },
    { key: "notes", label: "Notes", count: notes.length },
  ];

  return (
    <div>
      <div className="mb-5">
        <Link
          href="/admin/users"
          className="focus-ring inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted hover:text-ink"
        >
          <Icon.ArrowRight size={15} className="rotate-180" />
          All users
        </Link>
      </div>

      {/* Identity header */}
      <Card className="mb-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <Avatar firstName={u.firstName} lastName={u.lastName} size={56} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-semibold text-ink">
                  {u.firstName} {u.lastName}
                </h2>
                <Badge tone={VERIFY_TONE[u.verificationStatus]}>{u.verificationStatus}</Badge>
                {suspended ? <Badge tone="loss">Suspended</Badge> : null}
                {u.twoFactorEnabled ? (
                  <Badge tone="info">
                    <Icon.ShieldLock size={12} />
                    2FA
                  </Badge>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-muted">
                @{u.username} · {u.country}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-faint">
                <span className="inline-flex items-center gap-1.5">
                  <Icon.Mail size={13} />
                  {u.email}
                  <CopyButton value={u.email} label="" className="px-1 py-0.5" size={12} />
                </span>
                <span>{u.phone}</span>
                <span>Joined {formatDate(u.createdAt)}</span>
                <span>Active {relativeTime(mu.lastActiveAt)}</span>
              </div>
              {mu.flags.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {mu.flags.map((f) => (
                    <span
                      key={f}
                      className="inline-flex items-center gap-1 rounded-md border border-pending/25 bg-pending/10 px-2 py-0.5 text-[11px] font-medium text-pending"
                    >
                      <Icon.Alert size={11} />
                      {f}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          {/* Account actions */}
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setAdjustOpen(true)}>
              <Icon.Scale size={15} />
              Adjust balance
            </Button>
            <Dropdown
              trigger={({ toggle }) => (
                <Button variant="secondary" size="sm" onClick={toggle}>
                  Verification
                  <Icon.ChevronDown size={15} />
                </Button>
              )}
            >
              {(close) => (
                <div className="py-1">
                  {VERIFY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => {
                        onVerify(opt.value);
                        close();
                      }}
                      disabled={opt.value === u.verificationStatus}
                      className="focus-ring flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left text-sm text-ink transition-colors hover:bg-elevated disabled:cursor-not-allowed disabled:text-faint"
                    >
                      {opt.label}
                      {opt.value === u.verificationStatus ? <Icon.Check size={14} className="text-brand-soft" /> : null}
                    </button>
                  ))}
                </div>
              )}
            </Dropdown>
            {suspended ? (
              <Button variant="success" size="sm" onClick={onReactivate}>
                <Icon.CheckCircle size={15} />
                Reactivate
              </Button>
            ) : (
              <Button variant="danger" size="sm" onClick={() => setSuspendOpen(true)}>
                <Icon.Lock size={15} />
                Suspend
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Derived figures */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total portfolio" value={portfolio} format={(n) => formatUsd(n)} icon="Chart" tone="brand" index={0} hint="Wallet + active principal" />
        <StatCard label="Wallet balance" value={metrics.walletBalanceUsd} format={(n) => formatUsd(n)} icon="Wallet" tone="info" index={1} hint="Derived from ledger" />
        <StatCard label="Active investments" value={metrics.activeInvestmentUsd} format={(n) => formatUsd(n)} icon="Layers" tone="gain" index={2} hint={metrics.currentPlan ?? "No active plan"} />
        <StatCard label="Pending withdrawals" value={metrics.pendingWithdrawalUsd} format={(n) => formatUsd(n)} icon="Withdraw" tone="pending" index={3} hint={`${counts.withdrawals} in queue`} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Wallet balances */}
        <Card>
          <h3 className="mb-4 font-display text-base font-semibold text-ink">Wallet balances</h3>
          {wallet.length === 0 ? (
            <EmptyState compact icon={<Icon.Wallet size={22} />} title="Empty wallet" description="No balances across any asset yet." />
          ) : (
            <ul className="space-y-2.5">
              {wallet.map((b) => (
                <li key={b.asset} className="flex items-center justify-between gap-3 rounded-xl border border-line-strong/10 bg-elevated/30 px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand/10 text-xs font-semibold text-brand-soft">
                      {b.asset}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-ink tabular">{formatAsset(b.available, b.asset)}</p>
                      {b.reserved > 1e-9 ? (
                        <p className="text-[11px] text-pending">{formatAsset(b.reserved, b.asset)} reserved</p>
                      ) : null}
                    </div>
                  </div>
                  <span className="text-sm text-muted tabular">{formatUsd(b.usdValue)}</span>
                </li>
              ))}
            </ul>
          )}
          <dl className="mt-4 space-y-2 border-t border-line-strong/10 pt-4 text-sm">
            <SummaryRow label="Total deposited" value={formatUsd(metrics.totalDepositedUsd)} />
            <SummaryRow label="Total withdrawn" value={formatUsd(metrics.totalWithdrawnUsd)} />
            <SummaryRow label="Returns credited" value={formatUsd(metrics.totalEarnedUsd)} />
          </dl>
        </Card>

        {/* Sectioned content */}
        <div className="xl:col-span-2">
          <div className="mb-4 -mx-1 overflow-x-auto pb-1 no-scrollbar">
            <div className="inline-flex items-center gap-1 rounded-xl border border-line-strong/12 bg-elevated/60 p-1">
              {sections.map((s) => (
                <button
                  key={s.key}
                  onClick={() => setSection(s.key)}
                  aria-pressed={section === s.key}
                  className={cn(
                    "focus-ring relative inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors",
                    section === s.key ? "text-white" : "text-muted hover:text-ink",
                  )}
                >
                  {section === s.key ? (
                    <motion.span layoutId="admin-user-section" className="absolute inset-0 rounded-lg bg-brand" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                  ) : null}
                  <span className="relative z-10">{s.label}</span>
                  <span className={cn("relative z-10 text-xs", section === s.key ? "text-white/70" : "text-faint")}>{s.count}</span>
                </button>
              ))}
            </div>
          </div>

          {section === "activity" ? <ActivitySection userId={userId} /> : null}
          {section === "investments" ? <InvestmentsSection investments={investments} /> : null}
          {section === "support" ? <SupportSection userId={userId} /> : null}
          {section === "notes" ? <NotesSection userId={userId} /> : null}
        </div>
      </div>

      <AdjustBalanceModal
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        onConfirm={onAdjust}
        user={u}
        walletUsd={metrics.walletBalanceUsd}
      />

      <ReasonModal
        open={suspendOpen}
        onClose={() => setSuspendOpen(false)}
        onConfirm={onSuspendConfirm}
        title="Suspend account"
        description={`${u.firstName} ${u.lastName} will be blocked from transacting and notified. This can be reversed.`}
        label="Reason for suspension"
        confirmLabel="Suspend account"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Activity (transactions) — actionable per-user queues               */
/* ------------------------------------------------------------------ */

function ActivitySection({ userId }: { userId: string }) {
  const { state, approveWithdrawal, rejectWithdrawal, markWithdrawalProcessing, verifyDeposit, rejectDeposit } = useAdmin();
  const { success, info } = useToast();
  const mu = findUser(state, userId);
  const [rejecting, setRejecting] = useState<{ txId: string; kind: "withdrawal" | "deposit"; label: string } | null>(null);

  const txs = mu?.account.transactions ?? [];

  function reject(reason: string) {
    if (!rejecting || !mu) return;
    if (rejecting.kind === "withdrawal") {
      rejectWithdrawal(userId, rejecting.txId, reason);
      info("Withdrawal rejected", "The hold was released and the customer notified.");
    } else {
      rejectDeposit(userId, rejecting.txId, reason);
      info("Deposit rejected", "No funds credited; the customer was notified.");
    }
    setRejecting(null);
  }

  if (txs.length === 0) {
    return (
      <Card>
        <EmptyState compact icon={<Icon.Transactions size={22} />} title="No transactions" description="This customer has no account activity yet." />
      </Card>
    );
  }

  return (
    <>
      <Card className="p-0">
        <div className="hidden md:block">
          <Table>
            <THead>
              <TR>
                <TH>Type</TH>
                <TH>Amount</TH>
                <TH>Date</TH>
                <TH>Status</TH>
                <TH align="right">Actions</TH>
              </TR>
            </THead>
            <tbody>
              {txs.map((tx) => {
                const dir = txDirection(tx.amount);
                const Glyph = Icon[TX_ICON[tx.type]];
                const openW = tx.type === "Withdrawal" && (tx.status === "Pending" || tx.status === "Processing");
                const openD = tx.type === "Deposit" && (tx.status === "Pending" || tx.status === "Processing");
                return (
                  <TR key={tx.id}>
                    <TD>
                      <div className="flex items-center gap-2.5">
                        <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg", TX_ICON_TONE[tx.type])}>
                          <Glyph size={16} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ink">{tx.type}</p>
                          <p className="font-mono text-[11px] text-faint">{tx.reference}</p>
                        </div>
                      </div>
                    </TD>
                    <TD>
                      <span className={cn("font-semibold tabular", DIRECTION_TEXT[dir])}>
                        {DIRECTION_SIGN[dir]}
                        {formatAsset(Math.abs(tx.amount), tx.asset)}
                      </span>
                      {tx.asset !== "USD" ? <span className="block text-xs text-faint tabular">{formatUsd(tx.usdValue)}</span> : null}
                    </TD>
                    <TD className="whitespace-nowrap text-muted">
                      <span title={formatDateTime(tx.createdAt)}>{relativeTime(tx.createdAt)}</span>
                    </TD>
                    <TD>
                      <StatusBadge status={tx.status} />
                    </TD>
                    <TD align="right">
                      {openW ? (
                        <div className="inline-flex items-center gap-1.5">
                          {tx.status === "Pending" ? (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                markWithdrawalProcessing(userId, tx.id);
                                info("Marked processing", "The withdrawal is now in review.");
                              }}
                            >
                              Review
                            </Button>
                          ) : null}
                          <Button size="sm" variant="danger" onClick={() => setRejecting({ txId: tx.id, kind: "withdrawal", label: formatUsd(Math.abs(tx.usdValue)) })}>
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => {
                              approveWithdrawal(userId, tx.id);
                              success("Withdrawal approved", `${formatUsd(Math.abs(tx.usdValue))} settled. Customer notified.`);
                            }}
                          >
                            Approve
                          </Button>
                        </div>
                      ) : openD ? (
                        <div className="inline-flex items-center gap-1.5">
                          <Button size="sm" variant="danger" onClick={() => setRejecting({ txId: tx.id, kind: "deposit", label: formatUsd(Math.abs(tx.usdValue)) })}>
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => {
                              verifyDeposit(userId, tx.id);
                              success("Deposit verified", `${formatUsd(Math.abs(tx.usdValue))} credited. Customer notified.`);
                            }}
                          >
                            Verify
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-faint">—</span>
                      )}
                    </TD>
                  </TR>
                );
              })}
            </tbody>
          </Table>
        </div>

        {/* Mobile list */}
        <ul className="divide-y divide-line-strong/[0.07] md:hidden">
          {txs.map((tx) => {
            const dir = txDirection(tx.amount);
            const Glyph = Icon[TX_ICON[tx.type]];
            const openW = tx.type === "Withdrawal" && (tx.status === "Pending" || tx.status === "Processing");
            const openD = tx.type === "Deposit" && (tx.status === "Pending" || tx.status === "Processing");
            return (
              <li key={tx.id} className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", TX_ICON_TONE[tx.type])}>
                      <Glyph size={17} />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-ink">{tx.type}</p>
                      <p className="text-xs text-faint">{relativeTime(tx.createdAt)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={cn("block font-semibold tabular", DIRECTION_TEXT[dir])}>
                      {DIRECTION_SIGN[dir]}
                      {formatAsset(Math.abs(tx.amount), tx.asset)}
                    </span>
                    <StatusBadge status={tx.status} />
                  </div>
                </div>
                {openW || openD ? (
                  <div className="mt-3 flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="danger"
                      fullWidth
                      onClick={() => setRejecting({ txId: tx.id, kind: openW ? "withdrawal" : "deposit", label: formatUsd(Math.abs(tx.usdValue)) })}
                    >
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      variant="success"
                      fullWidth
                      onClick={() => {
                        if (openW) {
                          approveWithdrawal(userId, tx.id);
                          success("Withdrawal approved", `${formatUsd(Math.abs(tx.usdValue))} settled.`);
                        } else {
                          verifyDeposit(userId, tx.id);
                          success("Deposit verified", `${formatUsd(Math.abs(tx.usdValue))} credited.`);
                        }
                      }}
                    >
                      {openW ? "Approve" : "Verify"}
                    </Button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Card>

      <ReasonModal
        open={!!rejecting}
        onClose={() => setRejecting(null)}
        onConfirm={reject}
        title={rejecting?.kind === "withdrawal" ? "Reject withdrawal" : "Reject deposit"}
        description={rejecting ? `${rejecting.label} — the customer will be notified.` : undefined}
        label="Reason"
        confirmLabel="Reject"
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Investments                                                         */
/* ------------------------------------------------------------------ */

function InvestmentsSection({ investments }: { investments: SeedInvestment[] }) {
  if (investments.length === 0) {
    return (
      <Card>
        <EmptyState compact icon={<Icon.Layers size={22} />} title="No investments" description="This customer has not opened any plans." />
      </Card>
    );
  }
  return (
    <Card className="p-0">
      <Table>
        <THead>
          <TR>
            <TH>Plan</TH>
            <TH align="right">Principal</TH>
            <TH align="right">Projected</TH>
            <TH align="right">Realized</TH>
            <TH>Maturity</TH>
            <TH>Status</TH>
          </TR>
        </THead>
        <tbody>
          {investments.map((inv) => (
            <TR key={inv.id}>
              <TD>
                <p className="text-sm font-medium text-ink">{inv.planName}</p>
                <p className="text-[11px] text-faint">Opened {formatDate(inv.createdAt)}</p>
              </TD>
              <TD align="right" className="tabular text-ink">{formatUsd(inv.principalAmount)}</TD>
              <TD align="right" className="tabular text-muted">{formatUsd(inv.projectedReturn)}</TD>
              <TD align="right" className="tabular text-gain">{formatUsd(inv.realizedReturn)}</TD>
              <TD className="whitespace-nowrap text-muted">{formatDate(inv.maturityDate)}</TD>
              <TD>
                <StatusBadge status={inv.status} />
              </TD>
            </TR>
          ))}
        </tbody>
      </Table>
      <p className="border-t border-line-strong/10 px-4 py-3 text-xs text-muted">
        Projected returns are illustrative, not guaranteed.
      </p>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Support tickets — reply + status inline                            */
/* ------------------------------------------------------------------ */

function SupportSection({ userId }: { userId: string }) {
  const { state } = useAdmin();
  const mu = findUser(state, userId);
  const tickets = mu?.account.tickets ?? [];
  const [openId, setOpenId] = useState<string | null>(tickets[0]?.id ?? null);

  if (tickets.length === 0) {
    return (
      <Card>
        <EmptyState compact icon={<Icon.Support size={22} />} title="No tickets" description="This customer has not contacted support." />
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {tickets.map((t) => (
        <TicketPanel key={t.id} userId={userId} ticketId={t.id} open={openId === t.id} onToggle={() => setOpenId(openId === t.id ? null : t.id)} />
      ))}
    </div>
  );
}

function TicketPanel({ userId, ticketId, open, onToggle }: { userId: string; ticketId: string; open: boolean; onToggle: () => void }) {
  const { state, replyToTicket, setTicketStatus } = useAdmin();
  const { success } = useToast();
  const mu = findUser(state, userId);
  const ticket = mu?.account.tickets.find((t) => t.id === ticketId);
  const [draft, setDraft] = useState("");

  if (!ticket) return null;
  const closed = ticket.status === "Resolved" || ticket.status === "Closed";

  function send(resolve: boolean) {
    const body = draft.trim();
    if (!body) return;
    replyToTicket(userId, ticketId, body, resolve ? "Resolved" : "Pending");
    success(resolve ? "Replied & resolved" : "Reply sent", "The customer has been notified.");
    setDraft("");
  }

  return (
    <Card className="p-0">
      <button onClick={onToggle} className="focus-ring flex w-full items-center justify-between gap-3 p-4 text-left">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-faint">{ticket.number}</span>
            <StatusBadge status={ticket.status} />
            <Badge tone="neutral">{ticket.category}</Badge>
          </div>
          <p className="mt-1 truncate text-sm font-semibold text-ink">{ticket.subject}</p>
        </div>
        <Icon.ChevronDown size={18} className={cn("shrink-0 text-faint transition-transform", open && "rotate-180")} />
      </button>

      {open ? (
        <div className="border-t border-line-strong/10 p-4">
          <div className="space-y-3">
            {ticket.messages.map((m) => {
              const isSupport = m.author === "support";
              return (
                <div key={m.id} className={cn("flex gap-2.5", isSupport && "flex-row-reverse")}>
                  <span
                    className={cn(
                      "grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-semibold",
                      isSupport ? "bg-brand/10 text-brand-soft ring-1 ring-inset ring-brand/20" : "bg-elevated text-muted",
                    )}
                  >
                    {isSupport ? <Icon.Shield size={13} /> : m.authorName.slice(0, 1)}
                  </span>
                  <div className={cn("max-w-[80%]", isSupport && "text-right")}>
                    <div className={cn("rounded-2xl px-3.5 py-2 text-sm leading-relaxed", isSupport ? "bg-brand text-white" : "border border-line-strong/12 bg-elevated/60 text-ink")}>
                      {m.body}
                    </div>
                    <p className="mt-1 px-1 text-[11px] text-faint">
                      {m.authorName} · {relativeTime(m.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {closed ? (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-line-strong/10 bg-elevated/40 p-3 text-sm text-muted">
              <span>This ticket is {ticket.status.toLowerCase()}.</span>
              <Button size="sm" variant="ghost" onClick={() => setTicketStatus(userId, ticketId, "Open")}>
                Reopen
              </Button>
            </div>
          ) : (
            <div className="mt-4">
              <Textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a reply to the customer…"
                className="min-h-[80px]"
                aria-label="Reply to ticket"
              />
              <div className="mt-2 flex items-center justify-end gap-2">
                <Button size="sm" variant="secondary" disabled={!draft.trim()} onClick={() => send(true)}>
                  Reply &amp; resolve
                </Button>
                <Button size="sm" disabled={!draft.trim()} onClick={() => send(false)}>
                  <Icon.ArrowRight size={15} />
                  Send reply
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Operator notes                                                      */
/* ------------------------------------------------------------------ */

function NotesSection({ userId }: { userId: string }) {
  const { state, addNote } = useAdmin();
  const { success } = useToast();
  const mu = findUser(state, userId);
  const notes = mu?.notes ?? [];
  const [draft, setDraft] = useState("");

  function add() {
    const body = draft.trim();
    if (!body) return;
    addNote(userId, body);
    success("Note added", "Saved to this account's internal log.");
    setDraft("");
  }

  return (
    <Card>
      <h3 className="mb-3 font-display text-base font-semibold text-ink">Internal notes</h3>
      <div className="mb-4">
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add an internal note (visible to operators only)…"
          className="min-h-[72px]"
          aria-label="Add note"
        />
        <div className="mt-2 flex justify-end">
          <Button size="sm" disabled={!draft.trim()} onClick={add}>
            Add note
          </Button>
        </div>
      </div>
      {notes.length === 0 ? (
        <EmptyState compact icon={<Icon.Info size={22} />} title="No notes yet" description="Notes are internal and never shown to the customer." />
      ) : (
        <ul className="space-y-3">
          {notes.map((n) => (
            <li key={n.id} className="rounded-xl border border-line-strong/10 bg-elevated/30 p-3.5">
              <p className="text-sm text-ink">{n.body}</p>
              <p className="mt-1.5 text-[11px] text-faint">
                {n.author} · {relativeTime(n.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Balance adjustment modal (signed amount + reason)                  */
/* ------------------------------------------------------------------ */

function AdjustBalanceModal({
  open,
  onClose,
  onConfirm,
  user,
  walletUsd,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (deltaUsd: number, reason: string) => void;
  user: UserProfile;
  walletUsd: number;
}) {
  const [direction, setDirection] = useState<"credit" | "debit">("credit");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);

  const parsed = Number(amount);
  const amountValid = Number.isFinite(parsed) && parsed > 0;
  const reasonValid = reason.trim().length > 0;
  const valid = amountValid && reasonValid;
  const delta = direction === "credit" ? parsed : -parsed;

  function close() {
    setAmount("");
    setReason("");
    setTouched(false);
    setDirection("credit");
    onClose();
  }

  function confirm() {
    setTouched(true);
    if (!valid) return;
    onConfirm(delta, reason.trim());
    setAmount("");
    setReason("");
    setTouched(false);
    setDirection("credit");
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="Adjust balance"
      description={`Post a manual correction to ${user.firstName} ${user.lastName}'s account. This creates an auditable Adjustment transaction and ledger entry — balances stay derived.`}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button variant={direction === "credit" ? "success" : "danger"} onClick={confirm} disabled={!valid}>
            {direction === "credit" ? "Credit" : "Debit"} {amountValid ? formatUsd(parsed) : "account"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setDirection("credit")}
            className={cn(
              "focus-ring rounded-xl border p-3 text-left transition-colors",
              direction === "credit" ? "border-gain/40 bg-gain/[0.06]" : "border-line-strong/15 hover:border-line-strong/30",
            )}
          >
            <span className="flex items-center gap-2 text-sm font-medium text-ink">
              <Icon.Deposit size={16} className="text-gain" />
              Credit
            </span>
            <span className="mt-0.5 block text-xs text-faint">Add funds to the wallet</span>
          </button>
          <button
            onClick={() => setDirection("debit")}
            className={cn(
              "focus-ring rounded-xl border p-3 text-left transition-colors",
              direction === "debit" ? "border-loss/40 bg-loss/[0.06]" : "border-line-strong/15 hover:border-line-strong/30",
            )}
          >
            <span className="flex items-center gap-2 text-sm font-medium text-ink">
              <Icon.Withdraw size={16} className="text-loss" />
              Debit
            </span>
            <span className="mt-0.5 block text-xs text-faint">Remove funds from the wallet</span>
          </button>
        </div>

        <Field label="Amount (USD)" error={touched && !amountValid ? "Enter an amount greater than zero." : undefined}>
          {(id, describedBy) => (
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">$</span>
              <Input
                id={id}
                aria-describedby={describedBy}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                onBlur={() => setTouched(true)}
                inputMode="decimal"
                placeholder="0.00"
                className="pl-7"
                invalid={touched && !amountValid}
              />
            </div>
          )}
        </Field>

        <Field label="Reason" error={touched && !reasonValid ? "A reason is required for the audit log." : undefined}>
          {(id, describedBy) => (
            <Textarea
              id={id}
              aria-describedby={describedBy}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="e.g. Goodwill credit for delayed withdrawal (ticket SUP-000144)"
              invalid={touched && !reasonValid}
            />
          )}
        </Field>

        <div className="rounded-xl border border-line-strong/10 bg-elevated/40 p-3 text-xs text-muted">
          <div className="flex items-center justify-between">
            <span>Current wallet balance</span>
            <span className="tabular text-ink">{formatUsd(walletUsd)}</span>
          </div>
          {amountValid ? (
            <div className="mt-1 flex items-center justify-between">
              <span>After adjustment</span>
              <span className={cn("tabular font-medium", direction === "credit" ? "text-gain" : "text-loss")}>
                {formatUsd(walletUsd + delta)}
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="tabular text-ink">{value}</dd>
    </div>
  );
}
