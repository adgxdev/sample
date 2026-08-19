"use client";

import { useMemo, useState } from "react";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Table, THead, TH, TR, TD } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Icon } from "@/components/icons/Icon";
import { UserCell } from "@/components/admin/UserCell";
import { ReasonModal } from "@/components/admin/ReasonModal";
import { useAdmin } from "@/context/AdminContext";
import { useToast } from "@/context/ToastContext";
import { allWithdrawals, withdrawalQueue, type WithdrawalRow } from "@/services/admin";
import { formatUsd, formatAsset, formatDateTime, relativeTime } from "@/lib/format";

type Filter = "queue" | "all";

export default function AdminWithdrawalsPage() {
  const { state, metrics, approveWithdrawal, rejectWithdrawal, markWithdrawalProcessing } = useAdmin();
  const { success, info } = useToast();

  const [filter, setFilter] = useState<Filter>("queue");
  const [query, setQuery] = useState("");
  const [approving, setApproving] = useState<WithdrawalRow | null>(null);
  const [rejecting, setRejecting] = useState<WithdrawalRow | null>(null);

  const rows = useMemo(() => {
    const base = filter === "queue" ? withdrawalQueue(state) : allWithdrawals(state);
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (r) =>
        `${r.user.firstName} ${r.user.lastName}`.toLowerCase().includes(q) ||
        r.user.email.toLowerCase().includes(q) ||
        r.tx.reference.toLowerCase().includes(q),
    );
  }, [state, filter, query]);

  function confirmApprove() {
    if (!approving) return;
    approveWithdrawal(approving.user.id, approving.tx.id);
    success("Withdrawal approved", `${formatUsd(Math.abs(approving.tx.usdValue))} settled and the customer was notified.`);
    setApproving(null);
  }

  function confirmReject(reason: string) {
    if (!rejecting) return;
    rejectWithdrawal(rejecting.user.id, rejecting.tx.id, reason);
    info("Withdrawal rejected", "The hold was released and the customer was notified.");
    setRejecting(null);
  }

  function onProcessing(row: WithdrawalRow) {
    markWithdrawalProcessing(row.user.id, row.tx.id);
    info("Marked processing", "The withdrawal is now in review.");
  }

  return (
    <div>
      <PageHeading
        title="Withdrawals"
        description="Review and settle withdrawal requests. Approving posts the ledger debit; rejecting releases the hold. Both notify the customer."
        actions={
          <Badge tone={metrics.pendingWithdrawalCount > 0 ? "pending" : "neutral"}>
            {metrics.pendingWithdrawalCount} pending · {formatUsd(metrics.pendingWithdrawalUsd)}
          </Badge>
        }
      />

      <Card className="p-0">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-line-strong/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex rounded-xl border border-line-strong/15 bg-elevated/40 p-1">
            <FilterTab active={filter === "queue"} onClick={() => setFilter("queue")}>
              Queue
            </FilterTab>
            <FilterTab active={filter === "all"} onClick={() => setFilter("all")}>
              All
            </FilterTab>
          </div>
          <div className="relative sm:w-72">
            <Icon.Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, reference…"
              className="pl-9"
              aria-label="Search withdrawals"
            />
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Icon.CheckCircle size={24} />}
              title={filter === "queue" ? "Queue is clear" : "No withdrawals found"}
              description={filter === "queue" ? "There are no withdrawals awaiting review right now." : "Try a different search or switch to the queue."}
            />
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block">
              <Table>
                <THead>
                  <TR>
                    <TH>Customer</TH>
                    <TH>Amount</TH>
                    <TH>Destination</TH>
                    <TH>Requested</TH>
                    <TH>Status</TH>
                    <TH align="right">Actions</TH>
                  </TR>
                </THead>
                <tbody>
                  {rows.map((r) => {
                    const open = r.tx.status === "Pending" || r.tx.status === "Processing";
                    return (
                      <TR key={r.tx.id}>
                        <TD>
                          <UserCell user={r.user} href={`/admin/users/${r.user.id}`} />
                        </TD>
                        <TD>
                          <span className="font-semibold text-ink tabular">{formatUsd(Math.abs(r.tx.usdValue))}</span>
                          {r.tx.asset !== "USD" ? (
                            <span className="block text-xs text-faint">{formatAsset(Math.abs(r.tx.amount), r.tx.asset)}</span>
                          ) : null}
                          {r.tx.fee ? <span className="block text-[11px] text-faint">fee {formatUsd(r.tx.fee)}</span> : null}
                        </TD>
                        <TD className="text-muted">{r.tx.note?.split(" · ")[0] ?? "—"}</TD>
                        <TD className="whitespace-nowrap text-muted">
                          <span title={formatDateTime(r.tx.createdAt)}>{relativeTime(r.tx.createdAt)}</span>
                        </TD>
                        <TD>
                          <StatusBadge status={r.tx.status} />
                        </TD>
                        <TD align="right">
                          {open ? (
                            <div className="inline-flex items-center gap-2">
                              {r.tx.status === "Pending" ? (
                                <Button size="sm" variant="secondary" onClick={() => onProcessing(r)}>
                                  <Icon.Clock size={15} />
                                  Review
                                </Button>
                              ) : null}
                              <Button size="sm" variant="danger" onClick={() => setRejecting(r)}>
                                Reject
                              </Button>
                              <Button size="sm" variant="success" onClick={() => setApproving(r)}>
                                <Icon.Check size={15} />
                                Approve
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-faint">Settled</span>
                          )}
                        </TD>
                      </TR>
                    );
                  })}
                </tbody>
              </Table>
            </div>

            {/* Mobile cards */}
            <ul className="divide-y divide-line-strong/[0.07] md:hidden">
              {rows.map((r) => {
                const open = r.tx.status === "Pending" || r.tx.status === "Processing";
                return (
                  <li key={r.tx.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <UserCell user={r.user} href={`/admin/users/${r.user.id}`} />
                      <StatusBadge status={r.tx.status} />
                    </div>
                    <div className="mt-3 flex items-end justify-between">
                      <div>
                        <p className="font-display text-lg font-semibold text-ink tabular">{formatUsd(Math.abs(r.tx.usdValue))}</p>
                        <p className="text-xs text-faint">{relativeTime(r.tx.createdAt)}</p>
                      </div>
                      {open ? (
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="danger" onClick={() => setRejecting(r)}>
                            Reject
                          </Button>
                          <Button size="sm" variant="success" onClick={() => setApproving(r)}>
                            Approve
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </Card>

      {/* Approve confirmation */}
      <Modal
        open={!!approving}
        onClose={() => setApproving(null)}
        title="Approve withdrawal"
        description="This posts the ledger debit and marks the withdrawal completed."
        footer={
          <>
            <Button variant="secondary" onClick={() => setApproving(null)}>
              Cancel
            </Button>
            <Button variant="success" onClick={confirmApprove}>
              <Icon.Check size={16} />
              Approve &amp; settle
            </Button>
          </>
        }
      >
        {approving ? (
          <div className="space-y-3 text-sm">
            <Row label="Customer" value={`${approving.user.firstName} ${approving.user.lastName}`} />
            <Row label="Amount" value={formatUsd(Math.abs(approving.tx.usdValue))} strong />
            {approving.tx.asset !== "USD" ? <Row label="Asset" value={formatAsset(Math.abs(approving.tx.amount), approving.tx.asset)} /> : null}
            {approving.tx.fee ? <Row label="Network fee" value={formatUsd(approving.tx.fee)} /> : null}
            <Row label="Reference" value={approving.tx.reference} />
            <p className="rounded-lg border border-brand/20 bg-brand/5 p-3 text-xs text-muted">
              The funds are already reserved as a hold, so the customer&apos;s available balance won&apos;t change — this
              records the outflow on the ledger.
            </p>
          </div>
        ) : null}
      </Modal>

      {/* Reject with reason */}
      <ReasonModal
        open={!!rejecting}
        onClose={() => setRejecting(null)}
        onConfirm={confirmReject}
        title="Reject withdrawal"
        description={rejecting ? `${formatUsd(Math.abs(rejecting.tx.usdValue))} for ${rejecting.user.firstName} ${rejecting.user.lastName}. The hold will be released.` : undefined}
        label="Reason for rejection"
        confirmLabel="Reject withdrawal"
      />
    </div>
  );
}

function FilterTab({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={
        "focus-ring rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors " +
        (active ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink")
      }
      aria-pressed={active}
    >
      {children}
    </button>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted">{label}</span>
      <span className={strong ? "font-semibold text-ink tabular" : "text-ink tabular"}>{value}</span>
    </div>
  );
}
