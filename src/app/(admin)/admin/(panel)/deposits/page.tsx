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
import { CopyButton } from "@/components/ui/CopyButton";
import { UserCell } from "@/components/admin/UserCell";
import { ReasonModal } from "@/components/admin/ReasonModal";
import { useAdmin } from "@/context/AdminContext";
import { useToast } from "@/context/ToastContext";
import { allDeposits, depositQueue, type DepositRow } from "@/services/admin";
import { formatUsd, formatAsset, formatDateTime, relativeTime, truncateMiddle } from "@/lib/format";

type Filter = "queue" | "all";

export default function AdminDepositsPage() {
  const { state, metrics, verifyDeposit, rejectDeposit } = useAdmin();
  const { success, info } = useToast();

  const [filter, setFilter] = useState<Filter>("queue");
  const [query, setQuery] = useState("");
  const [verifying, setVerifying] = useState<DepositRow | null>(null);
  const [rejecting, setRejecting] = useState<DepositRow | null>(null);

  const rows = useMemo(() => {
    const base = filter === "queue" ? depositQueue(state) : allDeposits(state);
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (r) =>
        `${r.user.firstName} ${r.user.lastName}`.toLowerCase().includes(q) ||
        r.user.email.toLowerCase().includes(q) ||
        r.tx.reference.toLowerCase().includes(q) ||
        (r.tx.blockchainTxHash ?? "").toLowerCase().includes(q),
    );
  }, [state, filter, query]);

  function confirmVerify() {
    if (!verifying) return;
    verifyDeposit(verifying.user.id, verifying.tx.id);
    success("Deposit verified", `${formatUsd(Math.abs(verifying.tx.usdValue))} credited to ${verifying.user.firstName}. Customer notified.`);
    setVerifying(null);
  }

  function confirmReject(reason: string) {
    if (!rejecting) return;
    rejectDeposit(rejecting.user.id, rejecting.tx.id, reason);
    info("Deposit rejected", "No funds were credited and the customer was notified.");
    setRejecting(null);
  }

  return (
    <div>
      <PageHeading
        title="Deposits"
        description="Verify incoming payments. Verifying posts the ledger credit so the customer's wallet reflects the funds. Nothing is credited until you confirm."
        actions={
          <Badge tone={metrics.pendingDepositCount > 0 ? "pending" : "neutral"}>
            {metrics.pendingDepositCount} to verify · {formatUsd(metrics.pendingDepositUsd)}
          </Badge>
        }
      />

      <Card className="p-0">
        <div className="flex flex-col gap-3 border-b border-line-strong/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex rounded-xl border border-line-strong/15 bg-elevated/40 p-1">
            <FilterTab active={filter === "queue"} onClick={() => setFilter("queue")}>
              To verify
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
              placeholder="Search name, email, tx hash…"
              className="pl-9"
              aria-label="Search deposits"
            />
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Icon.CheckCircle size={24} />}
              title={filter === "queue" ? "Nothing to verify" : "No deposits found"}
              description={filter === "queue" ? "All incoming payments have been processed." : "Try a different search or switch to the queue."}
            />
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <THead>
                  <TR>
                    <TH>Customer</TH>
                    <TH>Amount</TH>
                    <TH>Method / network</TH>
                    <TH>Received</TH>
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
                        </TD>
                        <TD className="text-muted">
                          <span className="block">{r.tx.network ?? "Fiat"}</span>
                          {r.tx.blockchainTxHash ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-faint">
                              {truncateMiddle(r.tx.blockchainTxHash)}
                              <CopyButton value={r.tx.blockchainTxHash} size={12} />
                            </span>
                          ) : null}
                        </TD>
                        <TD className="whitespace-nowrap text-muted">
                          <span title={formatDateTime(r.tx.createdAt)}>{relativeTime(r.tx.createdAt)}</span>
                        </TD>
                        <TD>
                          <StatusBadge status={r.tx.status} />
                        </TD>
                        <TD align="right">
                          {open ? (
                            <div className="inline-flex items-center gap-2">
                              <Button size="sm" variant="danger" onClick={() => setRejecting(r)}>
                                Reject
                              </Button>
                              <Button size="sm" variant="success" onClick={() => setVerifying(r)}>
                                <Icon.Check size={15} />
                                Verify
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
                        <p className="text-xs text-faint">{r.tx.network ?? "Fiat"} · {relativeTime(r.tx.createdAt)}</p>
                      </div>
                      {open ? (
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="danger" onClick={() => setRejecting(r)}>
                            Reject
                          </Button>
                          <Button size="sm" variant="success" onClick={() => setVerifying(r)}>
                            Verify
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

      <Modal
        open={!!verifying}
        onClose={() => setVerifying(null)}
        title="Verify deposit"
        description="This posts the ledger credit and marks the deposit completed."
        footer={
          <>
            <Button variant="secondary" onClick={() => setVerifying(null)}>
              Cancel
            </Button>
            <Button variant="success" onClick={confirmVerify}>
              <Icon.Check size={16} />
              Verify &amp; credit
            </Button>
          </>
        }
      >
        {verifying ? (
          <div className="space-y-3 text-sm">
            <Row label="Customer" value={`${verifying.user.firstName} ${verifying.user.lastName}`} />
            <Row label="Amount" value={formatUsd(Math.abs(verifying.tx.usdValue))} strong />
            {verifying.tx.asset !== "USD" ? <Row label="Asset" value={formatAsset(Math.abs(verifying.tx.amount), verifying.tx.asset)} /> : null}
            <Row label="Method" value={verifying.tx.network ?? "Fiat"} />
            <Row label="Reference" value={verifying.tx.reference} />
            {verifying.tx.blockchainTxHash ? <Row label="Tx hash" value={truncateMiddle(verifying.tx.blockchainTxHash)} /> : null}
            <p className="rounded-lg border border-gain/20 bg-gain/5 p-3 text-xs text-muted">
              Confirm the payment actually arrived before verifying — this credits the customer&apos;s wallet.
            </p>
          </div>
        ) : null}
      </Modal>

      <ReasonModal
        open={!!rejecting}
        onClose={() => setRejecting(null)}
        onConfirm={confirmReject}
        title="Reject deposit"
        description={rejecting ? `${formatUsd(Math.abs(rejecting.tx.usdValue))} for ${rejecting.user.firstName} ${rejecting.user.lastName}. No funds will be credited.` : undefined}
        label="Reason for rejection"
        confirmLabel="Reject deposit"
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
