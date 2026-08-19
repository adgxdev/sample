"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { AreaChart, type ChartPoint } from "@/components/ui/Chart";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/icons/Icon";
import { UserCell } from "@/components/admin/UserCell";
import { useAdmin } from "@/context/AdminContext";
import { withdrawalQueue, depositQueue, ticketQueue, platformFlowSeries } from "@/services/admin";
import { formatUsd, formatDate, relativeTime } from "@/lib/format";
import { cn } from "@/lib/cn";

const TONE_DOT: Record<string, string> = {
  gain: "bg-gain",
  loss: "bg-loss",
  info: "bg-info",
  pending: "bg-pending",
  neutral: "bg-muted",
};

export default function AdminOverviewPage() {
  const { state, metrics } = useAdmin();

  const withdrawals = withdrawalQueue(state);
  const deposits = depositQueue(state);
  const tickets = ticketQueue(state).filter((t) => t.ticket.status === "Open" || t.ticket.status === "Pending");
  const flow = platformFlowSeries(state, 30);

  const depositSeries: ChartPoint[] = flow.map((f) => ({ label: formatDate(f.t), value: f.deposits }));
  const hasFlow = flow.some((f) => f.deposits > 0 || f.withdrawals > 0 || f.returns > 0);

  return (
    <div>
      <PageHeading
        title="Control center"
        description="Platform-wide operations at a glance. Every figure is derived from the ledger — approvals post immutable entries and notify customers."
        actions={
          <Badge tone="brand">
            <Icon.ShieldLock size={13} />
            Operations
          </Badge>
        }
      />

      {/* Primary metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Assets under management" value={metrics.platformAumUsd} format={(n) => formatUsd(n)} icon="Chart" tone="brand" index={0} hint={`${metrics.totalUsers} customer accounts`} />
        <StatCard label="Total wallet balances" value={metrics.totalWalletUsd} format={(n) => formatUsd(n)} icon="Wallet" tone="info" index={1} hint="Derived across all ledgers" />
        <StatCard label="Pending withdrawals" value={metrics.pendingWithdrawalUsd} format={(n) => formatUsd(n)} icon="Withdraw" tone="pending" index={2} hint={`${metrics.pendingWithdrawalCount} awaiting review`} href="/admin/withdrawals" />
        <StatCard label="Deposits to verify" value={metrics.pendingDepositUsd} format={(n) => formatUsd(n)} icon="Deposit" tone="gain" index={3} hint={`${metrics.pendingDepositCount} awaiting verification`} href="/admin/deposits" />
      </div>

      {/* Secondary metrics */}
      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MiniStat label="Verified users" value={String(metrics.verifiedUsers)} sub={`${metrics.pendingKycUsers} in KYC review`} icon="CheckCircle" tone="gain" />
        <MiniStat label="Open tickets" value={String(metrics.openTicketCount)} sub="Support queue" icon="Support" tone="info" href="/admin/support" />
        <MiniStat label="Total deposited" value={formatUsd(metrics.totalDepositedUsd, { compact: true })} sub="Lifetime, settled" icon="Deposit" tone="brand" />
        <MiniStat label="Returns paid" value={formatUsd(metrics.totalReturnsPaidUsd, { compact: true })} sub="Illustrative earnings" icon="Coins" tone="pending" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Flow chart */}
        <Card className="xl:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-ink">Platform flows</h3>
              <p className="text-sm text-muted">Settled deposits over the last 30 days</p>
            </div>
            <Link href="/admin/transactions" className="focus-ring inline-flex items-center gap-1 rounded-lg text-sm font-medium text-brand-soft hover:text-brand">
              All transactions
              <Icon.ArrowRight size={15} />
            </Link>
          </div>
          {hasFlow ? (
            <AreaChart data={depositSeries} height={240} tone="brand" id="admin-flow" formatValue={(n) => formatUsd(n)} />
          ) : (
            <EmptyState compact icon={<Icon.Chart size={22} />} title="No recent settled flows" description="Deposits and withdrawals from the last 30 days will chart here." />
          )}
        </Card>

        {/* Activity log */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-ink">Recent activity</h3>
            <Badge tone="neutral">{state.activity.length}</Badge>
          </div>
          {state.activity.length === 0 ? (
            <EmptyState compact icon={<Icon.Clock size={22} />} title="No activity yet" />
          ) : (
            <ul className="space-y-3">
              {state.activity.slice(0, 7).map((a, i) => (
                <motion.li
                  key={a.id}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  className="flex gap-3"
                >
                  <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", TONE_DOT[a.tone] ?? "bg-muted")} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{a.action}</p>
                    <p className="truncate text-xs text-muted">{a.detail}</p>
                    <p className="text-[11px] text-faint">
                      {a.actor} · {relativeTime(a.createdAt)}
                    </p>
                  </div>
                </motion.li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Queues */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <QueuePreview
          title="Withdrawals"
          href="/admin/withdrawals"
          count={withdrawals.length}
          icon="Withdraw"
          empty="No withdrawals awaiting review."
          rows={withdrawals.slice(0, 4).map((r) => ({
            id: r.tx.id,
            user: <UserCell user={r.user} href={`/admin/users/${r.user.id}`} secondary={relativeTime(r.tx.createdAt)} />,
            amount: formatUsd(Math.abs(r.tx.usdValue)),
            status: r.tx.status,
          }))}
        />
        <QueuePreview
          title="Deposits"
          href="/admin/deposits"
          count={deposits.length}
          icon="Deposit"
          empty="No deposits awaiting verification."
          rows={deposits.slice(0, 4).map((r) => ({
            id: r.tx.id,
            user: <UserCell user={r.user} href={`/admin/users/${r.user.id}`} secondary={relativeTime(r.tx.createdAt)} />,
            amount: formatUsd(Math.abs(r.tx.usdValue)),
            status: r.tx.status,
          }))}
        />
        <QueuePreview
          title="Support"
          href="/admin/support"
          count={tickets.length}
          icon="Support"
          empty="No open tickets."
          rows={tickets.slice(0, 4).map((r) => ({
            id: r.ticket.id,
            user: <UserCell user={r.user} href={`/admin/users/${r.user.id}`} secondary={r.ticket.subject} />,
            amount: r.ticket.number,
            status: r.ticket.status,
          }))}
        />
      </div>
    </div>
  );
}

function MiniStat({
  label,
  value,
  sub,
  icon,
  tone,
  href,
}: {
  label: string;
  value: string;
  sub: string;
  icon: Parameters<typeof StatCard>[0]["icon"];
  tone: "gain" | "loss" | "info" | "pending" | "brand" | "neutral";
  href?: string;
}) {
  const Glyph = Icon[icon];
  const toneClass: Record<string, string> = {
    gain: "bg-gain/10 text-gain",
    loss: "bg-loss/10 text-loss",
    info: "bg-info/10 text-info",
    pending: "bg-pending/10 text-pending",
    brand: "bg-brand/10 text-brand-soft",
    neutral: "bg-elevated text-muted",
  };
  const inner = (
    <>
      <div className="flex items-center gap-2">
        <span className={cn("grid h-8 w-8 place-items-center rounded-lg", toneClass[tone])}>
          <Glyph size={16} />
        </span>
        <p className="text-xs text-muted">{label}</p>
      </div>
      <p className="mt-2 font-display text-xl font-semibold text-ink tabular">{value}</p>
      <p className="text-[11px] text-faint">{sub}</p>
    </>
  );
  return href ? (
    <Link href={href} className="card focus-ring block p-4 transition-all hover:border-brand/40 hover:shadow-lift">
      {inner}
    </Link>
  ) : (
    <div className="card p-4">{inner}</div>
  );
}

function QueuePreview({
  title,
  href,
  count,
  icon,
  empty,
  rows,
}: {
  title: string;
  href: string;
  count: number;
  icon: Parameters<typeof StatCard>[0]["icon"];
  empty: string;
  rows: { id: string; user: React.ReactNode; amount: string; status: string }[];
}) {
  const Glyph = Icon[icon];
  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-elevated text-muted">
            <Glyph size={16} />
          </span>
          <h3 className="font-display text-base font-semibold text-ink">{title}</h3>
          {count > 0 ? <Badge tone="pending">{count}</Badge> : null}
        </div>
        <Link href={href} className="focus-ring rounded-lg text-sm font-medium text-brand-soft hover:text-brand">
          View
        </Link>
      </div>
      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line-strong/20 px-4 py-6 text-center text-sm text-muted">{empty}</p>
      ) : (
        <ul className="space-y-2.5">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3">
              {r.user}
              <span className="shrink-0 text-right">
                <span className="block text-sm font-semibold text-ink tabular">{r.amount}</span>
                <span className="block text-[11px] text-faint">{r.status}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
