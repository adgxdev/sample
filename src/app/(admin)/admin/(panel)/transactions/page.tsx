"use client";

import { useMemo, useState } from "react";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Table, THead, TH, TR, TD } from "@/components/ui/Table";
import { Tabs } from "@/components/ui/Tabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Input, Select } from "@/components/ui/Input";
import { CopyButton } from "@/components/ui/CopyButton";
import { Icon } from "@/components/icons/Icon";
import { UserCell } from "@/components/admin/UserCell";
import { useAdmin } from "@/context/AdminContext";
import { allTransactions, type TransactionRow } from "@/services/admin";
import { TX_ICON, TX_ICON_TONE, txDirection, DIRECTION_SIGN, DIRECTION_TEXT } from "@/lib/tx-display";
import { formatUsd, formatAsset, formatDateTime, relativeTime, truncateMiddle } from "@/lib/format";
import type { TransactionType } from "@/types";
import { cn } from "@/lib/cn";

type TypeFilter = "all" | TransactionType;

const TYPE_FILTERS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Deposit", label: "Deposits" },
  { value: "Withdrawal", label: "Withdrawals" },
  { value: "Investment", label: "Investments" },
  { value: "Investment return", label: "Returns" },
  { value: "Exchange", label: "Exchanges" },
  { value: "Adjustment", label: "Adjustments" },
];

const STATUS_OPTIONS = ["all", "Completed", "Pending", "Processing", "Failed", "Rejected", "Cancelled"] as const;

export default function AdminTransactionsPage() {
  const { state, metrics } = useAdmin();
  const [type, setType] = useState<TypeFilter>("all");
  const [status, setStatus] = useState<(typeof STATUS_OPTIONS)[number]>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<TransactionRow | null>(null);

  const all = useMemo(() => allTransactions(state), [state]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((r) => {
      if (type !== "all" && r.tx.type !== type) return false;
      if (status !== "all" && r.tx.status !== status) return false;
      if (q) {
        const haystack = `${r.tx.type} ${r.tx.reference} ${r.tx.note ?? ""} ${r.tx.asset} ${r.user.firstName} ${r.user.lastName} ${r.user.email}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [all, type, status, query]);

  return (
    <div>
      <PageHeading
        title="Transactions"
        description="The platform-wide ledger view. Every entry is immutable and derived — this is the source of truth behind all balances."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total deposited" value={metrics.totalDepositedUsd} format={(n) => formatUsd(n)} icon="Deposit" tone="gain" index={0} hint="Lifetime, settled" />
        <StatCard label="Total withdrawn" value={metrics.totalWithdrawnUsd} format={(n) => formatUsd(n)} icon="Withdraw" tone="info" index={1} hint="Lifetime, settled" />
        <StatCard label="Returns paid" value={metrics.totalReturnsPaidUsd} format={(n) => formatUsd(n)} icon="Coins" tone="brand" index={2} hint="Illustrative earnings" />
        <StatCard label="Total records" value={all.length} format={(n) => String(n)} icon="Transactions" tone="neutral" index={3} hint="Across all customers" />
      </div>

      <div className="mt-6 mb-5 space-y-3">
        <div className="-mx-1 overflow-x-auto pb-1 no-scrollbar">
          <Tabs items={TYPE_FILTERS} value={type} onChange={setType} size="sm" layoutId="admin-tx-type" />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Icon.Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by customer, reference, note or asset" className="pl-10" aria-label="Search transactions" />
          </div>
          <div className="sm:w-48">
            <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Filter by status">
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s === "all" ? "All statuses" : s}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Icon.Transactions size={24} />}
          title="No transactions found"
          description={query || type !== "all" || status !== "all" ? "Try adjusting your filters or search." : "Platform activity will appear here."}
        />
      ) : (
        <Card className="p-0">
          <div className="hidden md:block">
            <Table>
              <THead>
                <TR>
                  <TH>Customer</TH>
                  <TH>Type</TH>
                  <TH align="right">Amount</TH>
                  <TH>Date</TH>
                  <TH>Status</TH>
                  <TH align="right" />
                </TR>
              </THead>
              <tbody>
                {rows.map((r) => {
                  const dir = txDirection(r.tx.amount);
                  const Glyph = Icon[TX_ICON[r.tx.type]];
                  return (
                    <TR key={r.tx.id} onClick={() => setSelected(r)}>
                      <TD>
                        <UserCell user={r.user} href={`/admin/users/${r.user.id}`} />
                      </TD>
                      <TD>
                        <div className="flex items-center gap-2">
                          <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-lg", TX_ICON_TONE[r.tx.type])}>
                            <Glyph size={14} />
                          </span>
                          <span className="text-sm text-ink">{r.tx.type}</span>
                        </div>
                      </TD>
                      <TD align="right">
                        <span className={cn("font-semibold tabular", DIRECTION_TEXT[dir])}>
                          {DIRECTION_SIGN[dir]}
                          {formatAsset(Math.abs(r.tx.amount), r.tx.asset)}
                        </span>
                        {r.tx.asset !== "USD" ? <span className="block text-xs text-faint tabular">{formatUsd(r.tx.usdValue)}</span> : null}
                      </TD>
                      <TD className="whitespace-nowrap text-muted">
                        <span title={formatDateTime(r.tx.createdAt)}>{relativeTime(r.tx.createdAt)}</span>
                      </TD>
                      <TD>
                        <StatusBadge status={r.tx.status} />
                      </TD>
                      <TD align="right">
                        <Icon.ChevronRight size={16} className="text-faint" />
                      </TD>
                    </TR>
                  );
                })}
              </tbody>
            </Table>
          </div>

          {/* Mobile list */}
          <ul className="divide-y divide-line-strong/[0.07] md:hidden">
            {rows.map((r) => {
              const dir = txDirection(r.tx.amount);
              const Glyph = Icon[TX_ICON[r.tx.type]];
              return (
                <li key={r.tx.id}>
                  <button onClick={() => setSelected(r)} className="focus-ring block w-full p-4 text-left">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", TX_ICON_TONE[r.tx.type])}>
                          <Glyph size={17} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {r.tx.type} · {r.user.firstName} {r.user.lastName}
                          </p>
                          <p className="text-xs text-faint">{relativeTime(r.tx.createdAt)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={cn("block font-semibold tabular", DIRECTION_TEXT[dir])}>
                          {DIRECTION_SIGN[dir]}
                          {formatAsset(Math.abs(r.tx.amount), r.tx.asset)}
                        </span>
                        <StatusBadge status={r.tx.status} />
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="border-t border-line-strong/10 px-4 py-3 text-xs text-muted">
            Showing {rows.length} of {all.length} transactions.
          </p>
        </Card>
      )}

      <TransactionDetailModal row={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function TransactionDetailModal({ row, onClose }: { row: TransactionRow | null; onClose: () => void }) {
  if (!row) return null;
  const { tx, user } = row;
  const dir = txDirection(tx.amount);
  const Glyph = Icon[TX_ICON[tx.type]];

  return (
    <Modal open={!!row} onClose={onClose} title="Transaction details" size="md">
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <span className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-xl", TX_ICON_TONE[tx.type])}>
            <Glyph size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-semibold text-ink">{tx.type}</p>
            <p className="text-xs text-faint">{formatDateTime(tx.createdAt)}</p>
          </div>
          <div className="text-right">
            <p className={cn("font-display text-lg font-semibold tabular", DIRECTION_TEXT[dir])}>
              {DIRECTION_SIGN[dir]}
              {formatAsset(Math.abs(tx.amount), tx.asset)}
            </p>
            {tx.asset !== "USD" ? <p className="text-xs text-faint tabular">{formatUsd(tx.usdValue)}</p> : null}
          </div>
        </div>

        <dl className="space-y-3 rounded-xl border border-line-strong/10 bg-elevated/40 p-4 text-sm">
          <DetailRow label="Customer" value={<UserCell user={user} href={`/admin/users/${user.id}`} />} />
          <DetailRow label="Status" value={<StatusBadge status={tx.status} />} />
          <DetailRow
            label="Reference"
            value={
              <span className="inline-flex items-center gap-1.5">
                <span className="font-mono text-xs text-ink">{tx.reference}</span>
                <CopyButton value={tx.reference} label="" className="px-1 py-0.5" />
              </span>
            }
          />
          <DetailRow label="Asset" value={<Badge tone="neutral">{tx.asset}</Badge>} />
          {tx.network ? <DetailRow label="Network" value={<span className="text-ink">{tx.network}</span>} /> : null}
          {typeof tx.fee === "number" && tx.fee > 0 ? <DetailRow label="Fee" value={<span className="text-loss tabular">−{formatUsd(tx.fee)}</span>} /> : null}
          <DetailRow label="USD value" value={<span className="text-ink tabular">{formatUsd(tx.usdValue)}</span>} />
          {tx.blockchainTxHash ? (
            <DetailRow
              label="Tx hash"
              value={
                <span className="inline-flex items-center gap-1.5">
                  <span className="font-mono text-xs text-ink">{truncateMiddle(tx.blockchainTxHash, 8, 8)}</span>
                  <CopyButton value={tx.blockchainTxHash} label="" className="px-1 py-0.5" />
                </span>
              }
            />
          ) : null}
        </dl>

        {tx.note ? (
          <div className="rounded-xl border border-line-strong/10 p-3.5 text-sm text-muted">
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-faint">Note</p>
            {tx.note}
          </div>
        ) : null}
      </div>
    </Modal>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}
