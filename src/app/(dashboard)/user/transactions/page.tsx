"use client";

import { useMemo, useState } from "react";
import { useAccount } from "@/context/AccountContext";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { TransactionRow } from "@/components/dashboard/TransactionRow";
import { Tabs } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { Select, Input } from "@/components/ui/Input";
import { StatusBadge, Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { CopyButton } from "@/components/ui/CopyButton";
import { Icon } from "@/components/icons/Icon";
import { TX_ICON, TX_ICON_TONE, txDirection, DIRECTION_SIGN, DIRECTION_TEXT } from "@/lib/tx-display";
import { formatUsd, formatAsset, formatDateTime, truncateMiddle } from "@/lib/format";
import type { Transaction, TransactionType } from "@/types";
import { cn } from "@/lib/cn";

type TypeFilter = "all" | TransactionType;

const TYPE_FILTERS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Deposit", label: "Deposits" },
  { value: "Withdrawal", label: "Withdrawals" },
  { value: "Investment", label: "Investments" },
  { value: "Investment return", label: "Returns" },
  { value: "Exchange", label: "Exchanges" },
  { value: "Fee", label: "Fees" },
];

const STATUS_OPTIONS = ["all", "Completed", "Pending", "Processing", "Failed", "Rejected", "Cancelled"] as const;

export default function TransactionsPage() {
  const { state } = useAccount();
  const [type, setType] = useState<TypeFilter>("all");
  const [status, setStatus] = useState<(typeof STATUS_OPTIONS)[number]>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.transactions.filter((tx) => {
      if (type !== "all" && tx.type !== type) return false;
      if (status !== "all" && tx.status !== status) return false;
      if (q) {
        const haystack = `${tx.type} ${tx.reference} ${tx.note ?? ""} ${tx.asset} ${tx.network ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [state.transactions, type, status, query]);

  // Group by calendar day for a scannable statement.
  const groups = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const tx of filtered) {
      const key = new Date(tx.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
      const list = map.get(key) ?? [];
      list.push(tx);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div>
      <PageHeading
        title="Transactions"
        description="A complete, immutable record of your account activity. Every entry is derived from the ledger."
      />

      {/* Controls */}
      <div className="mb-5 space-y-3">
        <div className="-mx-1 overflow-x-auto pb-1 no-scrollbar">
          <Tabs items={TYPE_FILTERS} value={type} onChange={setType} size="sm" layoutId="tx-type-filter" />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Icon.Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by reference, note or asset"
              className="pl-10"
              aria-label="Search transactions"
            />
          </div>
          <div className="sm:w-48">
            <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Filter by status">
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s === "all" ? "All statuses" : s}</option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Icon.Transactions size={24} />}
          title="No transactions found"
          description={query || type !== "all" || status !== "all" ? "Try adjusting your filters or search." : "Your activity will appear here once you deposit or invest."}
        />
      ) : (
        <div className="space-y-6">
          {groups.map(([day, txs]) => (
            <div key={day}>
              <h2 className="mb-1 px-2 text-xs font-medium uppercase tracking-wide text-faint">{day}</h2>
              <div className="card divide-y divide-line-strong/[0.07] p-1.5">
                {txs.map((tx) => (
                  <TransactionRow key={tx.id} tx={tx} onClick={() => setSelected(tx)} />
                ))}
              </div>
            </div>
          ))}
          <p className="px-2 text-xs text-muted">
            Showing {filtered.length} of {state.transactions.length} transactions.
          </p>
        </div>
      )}

      {/* Detail modal */}
      <TransactionDetailModal tx={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function TransactionDetailModal({ tx, onClose }: { tx: Transaction | null; onClose: () => void }) {
  if (!tx) return null;
  const dir = txDirection(tx.amount);
  const Glyph = Icon[TX_ICON[tx.type]];

  return (
    <Modal open={!!tx} onClose={onClose} title="Transaction details" size="md">
      <div className="space-y-5">
        {/* Header */}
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
              {DIRECTION_SIGN[dir]}{formatAsset(Math.abs(tx.amount), tx.asset)}
            </p>
            {tx.asset !== "USD" ? <p className="text-xs text-faint tabular">{formatUsd(tx.usdValue)}</p> : null}
          </div>
        </div>

        <dl className="space-y-3 rounded-xl border border-line-strong/10 bg-elevated/40 p-4 text-sm">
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
          {typeof tx.fee === "number" && tx.fee > 0 ? (
            <DetailRow label="Fee" value={<span className="text-loss tabular">−{formatUsd(tx.fee)}</span>} />
          ) : null}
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

        {tx.status === "Pending" ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-pending/25 bg-pending/5 p-3.5 text-xs leading-relaxed text-pending">
            <Icon.Clock size={16} className="mt-0.5 shrink-0" />
            This transaction is awaiting review. It will update automatically once processed.
          </div>
        ) : null}
      </div>
    </Modal>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}
