"use client";

import { useState } from "react";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { CopyButton } from "@/components/ui/CopyButton";
import { Avatar } from "@/components/dashboard/Avatar";
import { Icon } from "@/components/icons/Icon";
import { useAdmin } from "@/context/AdminContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { useToast } from "@/context/ToastContext";
import { ADMIN_CREDENTIALS } from "@/config/admin";

export default function AdminSettingsPage() {
  const { admin } = useAdminAuth();
  const { metrics, reset } = useAdmin();
  const { success } = useToast();
  const [resetOpen, setResetOpen] = useState(false);

  const operatorName = admin?.name ?? "Operator";
  const [firstName, ...rest] = operatorName.split(" ");
  const lastName = rest.join(" ");

  function confirmReset() {
    reset();
    setResetOpen(false);
    success("Demo data reset", "All accounts, queues, and activity were restored to their seeded state.");
  }

  return (
    <div>
      <PageHeading
        title="Settings"
        description="Operator profile, demo access reference, and platform controls for the operations console."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Operator identity */}
        <Card>
          <h3 className="mb-4 font-display text-base font-semibold text-ink">Operator profile</h3>
          <div className="flex items-center gap-4">
            <Avatar firstName={firstName} lastName={lastName} size={52} />
            <div>
              <p className="font-display text-lg font-semibold text-ink">{operatorName}</p>
              <p className="text-sm text-muted">{admin?.role ?? "Operations Admin"}</p>
              <p className="mt-0.5 text-xs text-faint">{admin?.email}</p>
            </div>
          </div>
          <dl className="mt-5 space-y-2.5 border-t border-line-strong/10 pt-4 text-sm">
            <InfoRow label="Session" value={<Badge tone="gain">Signed in</Badge>} />
            <InfoRow label="Session storage" value={<span className="text-muted">Separate from customer app</span>} />
            <InfoRow label="Role scope" value={<span className="text-muted">Full operations access (demo)</span>} />
          </dl>
        </Card>

        {/* Platform snapshot */}
        <Card>
          <h3 className="mb-4 font-display text-base font-semibold text-ink">Platform snapshot</h3>
          <dl className="space-y-2.5 text-sm">
            <InfoRow label="Customer accounts" value={<span className="tabular text-ink">{metrics.totalUsers}</span>} />
            <InfoRow label="Verified" value={<span className="tabular text-ink">{metrics.verifiedUsers}</span>} />
            <InfoRow label="In KYC review" value={<span className="tabular text-ink">{metrics.pendingKycUsers}</span>} />
            <InfoRow label="Suspended" value={<span className="tabular text-ink">{metrics.suspendedUsers}</span>} />
            <InfoRow label="Pending withdrawals" value={<span className="tabular text-ink">{metrics.pendingWithdrawalCount}</span>} />
            <InfoRow label="Deposits to verify" value={<span className="tabular text-ink">{metrics.pendingDepositCount}</span>} />
            <InfoRow label="Open tickets" value={<span className="tabular text-ink">{metrics.openTicketCount}</span>} />
          </dl>
        </Card>
      </div>

      {/* Demo access reference */}
      <Card className="mt-6">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-soft">
            <Icon.ShieldLock size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base font-semibold text-ink">Demo access</h3>
            <p className="mt-1 text-sm text-muted">
              Credentials for the operations console. Surfaced here (and in the README) so the admin surface can be explored.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <CredRow label="Console URL" value="/admin/login" />
              <CredRow label="Operator email" value={ADMIN_CREDENTIALS.email} />
              <CredRow label="Password" value={ADMIN_CREDENTIALS.password} />
            </div>
          </div>
        </div>
      </Card>

      {/* Security disclaimer */}
      <Card className="mt-6 border-pending/25 bg-pending/[0.04]">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-pending/10 text-pending">
            <Icon.Alert size={18} />
          </span>
          <div>
            <h3 className="font-display text-base font-semibold text-ink">Demo gate — not real authentication</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              This console is a client-side demonstration. Admin access is gated by a static credential check with no
              server enforcement. In production, operator authorization must be enforced on the server with real roles,
              multi-factor authentication, and durable audit logging. Every money-moving action here posts through the
              same immutable ledger the customer app uses, so balances always stay derived.
            </p>
          </div>
        </div>
      </Card>

      {/* Danger zone */}
      <Card className="mt-6 border-loss/20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-ink">Reset demo data</h3>
            <p className="mt-1 text-sm text-muted">
              Restore all customers, queues, tickets, and activity to their original seeded state. This only affects the
              in-memory demo — nothing is persisted.
            </p>
          </div>
          <Button variant="danger" onClick={() => setResetOpen(true)} className="shrink-0">
            <Icon.Repeat size={16} />
            Reset data
          </Button>
        </div>
      </Card>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset demo data?"
        description="This restores every account, queue, and activity entry to the seeded state. Any approvals, adjustments, or replies you made in this session will be discarded."
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmReset}>
              Reset everything
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">This action cannot be undone, but it only affects demo data in your browser.</p>
      </Modal>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}

function CredRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line-strong/12 bg-elevated/40 p-3">
      <p className="text-[11px] font-medium uppercase tracking-wide text-faint">{label}</p>
      <div className="mt-1 flex items-center justify-between gap-2">
        <span className="truncate font-mono text-sm text-ink">{value}</span>
        <CopyButton value={value} label="" className="shrink-0 px-1 py-0.5" />
      </div>
    </div>
  );
}
