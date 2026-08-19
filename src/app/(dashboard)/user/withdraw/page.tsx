"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAccount } from "@/context/AccountContext";
import { useToast } from "@/context/ToastContext";
import { WITHDRAWAL_CONFIG } from "@/data/deposit";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select } from "@/components/ui/Input";
import { Icon } from "@/components/icons/Icon";
import { formatUsd, formatPercent, roundCents, clamp } from "@/lib/format";
import { cn } from "@/lib/cn";

type Destination = "bank" | "crypto" | "paypal";

const DESTINATIONS: { value: Destination; label: string; placeholder: string; hint: string }[] = [
  { value: "bank", label: "Bank account", placeholder: "Account ending in 4402", hint: "1–3 business days after review" },
  { value: "crypto", label: "Crypto wallet", placeholder: "Wallet address", hint: "Sent on-chain after review" },
  { value: "paypal", label: "PayPal", placeholder: "PayPal email", hint: "Usually same day after review" },
];

export default function WithdrawPage() {
  const { wallet, metrics, postTransactions } = useAccount();
  const { success } = useToast();
  const router = useRouter();

  const availableUsd = useMemo(
    () => wallet.find((b) => b.asset === "USD")?.available ?? 0,
    [wallet],
  );

  const [amount, setAmount] = useState<string>("");
  const [destination, setDestination] = useState<Destination>("bank");
  const [destinationDetail, setDestinationDetail] = useState<string>("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const numeric = Number(amount) || 0;
  const dest = DESTINATIONS.find((d) => d.value === destination)!;

  const fees = useMemo(() => {
    const pct = roundCents(numeric * WITHDRAWAL_CONFIG.percentageFee);
    const total = roundCents(pct + WITHDRAWAL_CONFIG.flatFeeUsd);
    return { pct, flat: WITHDRAWAL_CONFIG.flatFeeUsd, total };
  }, [numeric]);

  const receive = Math.max(0, roundCents(numeric - fees.total));

  const error = useMemo(() => {
    if (numeric <= 0) return null;
    if (numeric < WITHDRAWAL_CONFIG.minimumUsd)
      return `Minimum withdrawal is ${formatUsd(WITHDRAWAL_CONFIG.minimumUsd)}.`;
    if (numeric > availableUsd) return "This exceeds your available balance.";
    if (receive <= 0) return "Amount must be greater than the fees.";
    return null;
  }, [numeric, availableUsd, receive]);

  const canSubmit = numeric > 0 && !error && destinationDetail.trim().length > 0;

  function setMax() {
    setAmount(String(clamp(Math.floor(availableUsd * 100) / 100, 0, availableUsd)));
  }

  function handleConfirm() {
    setSubmitting(true);
    // Withdrawals post as Pending (a hold), not settled — a real backend reviews
    // and later completes them. Pending debits reserve funds but don't hit the
    // ledger yet, mirroring reservedByAsset().
    setTimeout(() => {
      postTransactions([
        {
          type: "Withdrawal",
          status: "Pending",
          asset: "USD",
          amount: -numeric,
          usdValue: numeric,
          fee: fees.total,
          note: `Withdrawal to ${dest.label} · awaiting review`,
        },
      ]);
      setSubmitting(false);
      setConfirmOpen(false);
      setAmount("");
      setDestinationDetail("");
      success("Withdrawal requested", `${formatUsd(numeric)} is now awaiting review (${WITHDRAWAL_CONFIG.reviewWindow}).`);
      router.push("/user/transactions");
    }, 900);
  }

  return (
    <div>
      <PageHeading
        title="Withdraw funds"
        description="Move funds from your wallet to an external destination. Withdrawals are reviewed before they're processed."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* Form */}
        <div className="xl:col-span-3">
          <div className="card p-5 sm:p-6">
            {/* Available */}
            <div className="mb-5 flex items-center justify-between rounded-xl border border-line-strong/12 bg-elevated/40 px-4 py-3">
              <span className="flex items-center gap-2 text-sm text-muted">
                <Icon.Wallet size={16} className="text-brand-soft" />
                Available to withdraw
              </span>
              <span className="font-display text-lg font-semibold text-ink tabular">{formatUsd(availableUsd)}</span>
            </div>

            {/* Amount */}
            <label htmlFor="withdraw-amount" className="mb-1.5 block text-sm font-medium text-ink">
              Amount (USD)
            </label>
            <div
              className={cn(
                "flex items-center gap-2 rounded-xl border bg-overlay px-4 transition-colors",
                error ? "border-loss/50" : "border-line-strong/15 focus-within:border-brand/50",
              )}
            >
              <span className="text-lg font-medium text-faint">$</span>
              <input
                id="withdraw-amount"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
                placeholder="0.00"
                aria-describedby="withdraw-error"
                className="h-13 w-full bg-transparent font-display text-2xl font-semibold text-ink outline-none tabular placeholder:text-faint"
              />
              <button
                type="button"
                onClick={setMax}
                className="focus-ring shrink-0 rounded-lg border border-line-strong/15 bg-elevated/60 px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-brand/40 hover:text-ink"
              >
                Max
              </button>
            </div>
            <p id="withdraw-error" className="mt-2 min-h-[1.25rem] text-sm" aria-live="polite">
              {error ? (
                <span className="inline-flex items-center gap-1.5 text-loss">
                  <Icon.Alert size={15} />
                  {error}
                </span>
              ) : (
                <span className="text-faint">Minimum {formatUsd(WITHDRAWAL_CONFIG.minimumUsd)}</span>
              )}
            </p>

            {/* Destination */}
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Destination">
                {(id) => (
                  <Select
                    id={id}
                    value={destination}
                    onChange={(e) => setDestination(e.target.value as Destination)}
                  >
                    {DESTINATIONS.map((d) => (
                      <option key={d.value} value={d.value}>{d.label}</option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Details" hint={dest.hint}>
                {(id, describedBy) => (
                  <Input
                    id={id}
                    aria-describedby={describedBy}
                    value={destinationDetail}
                    onChange={(e) => setDestinationDetail(e.target.value)}
                    placeholder={dest.placeholder}
                  />
                )}
              </Field>
            </div>

            <Button
              type="button"
              fullWidth
              size="lg"
              className="mt-6"
              disabled={!canSubmit}
              onClick={() => setConfirmOpen(true)}
            >
              Review withdrawal
              <Icon.ArrowRight size={18} />
            </Button>
          </div>
        </div>

        {/* Summary */}
        <div className="xl:col-span-2">
          <div className="card p-5 sm:p-6 xl:sticky xl:top-24">
            <h3 className="font-display text-base font-semibold text-ink">Summary</h3>
            <dl className="mt-4 space-y-3 text-sm">
              <SummaryRow label="Amount" value={formatUsd(numeric)} />
              <SummaryRow label={`Processing fee (${formatPercent(WITHDRAWAL_CONFIG.percentageFee)})`} value={`−${formatUsd(fees.pct)}`} tone="loss" />
              <SummaryRow label="Network / flat fee" value={`−${formatUsd(fees.flat)}`} tone="loss" />
              <div className="border-t border-line-strong/10 pt-3">
                <SummaryRow
                  label={<span className="font-semibold text-ink">You&apos;ll receive</span>}
                  value={<span className="font-display text-base font-semibold text-ink">{formatUsd(receive)}</span>}
                />
              </div>
            </dl>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-line-strong/10 bg-elevated/40 p-3.5 text-xs leading-relaxed text-muted">
              <Icon.Clock size={16} className="mt-0.5 shrink-0 text-brand-soft" />
              Withdrawals are reviewed within {WITHDRAWAL_CONFIG.reviewWindow}. You&apos;ll be notified when the status changes.
            </div>

            {metrics.pendingWithdrawalUsd > 0 ? (
              <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-pending/25 bg-pending/5 p-3.5 text-xs leading-relaxed text-pending">
                <Icon.Info size={16} className="mt-0.5 shrink-0" />
                You have {formatUsd(metrics.pendingWithdrawalUsd)} in withdrawals already awaiting review.
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Confirmation */}
      <Modal
        open={confirmOpen}
        onClose={() => !submitting && setConfirmOpen(false)}
        title="Confirm withdrawal"
        description="Review the details carefully. This request will be sent for review."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={handleConfirm} loading={submitting}>
              {submitting ? "Submitting…" : "Confirm withdrawal"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <dl className="space-y-2.5 text-sm">
            <SummaryRow label="Amount" value={<span className="font-semibold text-ink">{formatUsd(numeric)}</span>} />
            <SummaryRow label="Total fees" value={<span className="text-loss">−{formatUsd(fees.total)}</span>} />
            <SummaryRow label="You'll receive" value={<span className="font-semibold text-ink">{formatUsd(receive)}</span>} />
            <SummaryRow label="Destination" value={<span className="text-ink">{dest.label}</span>} />
            <SummaryRow label="To" value={<span className="max-w-[12rem] truncate text-ink">{destinationDetail}</span>} />
          </dl>

          <div className="flex items-start gap-2.5 rounded-lg border border-info/25 bg-info/5 p-3 text-xs leading-relaxed text-info">
            <Icon.ShieldLock size={16} className="mt-0.5 shrink-0" />
            For your security, double-check the destination. Withdrawals cannot be reversed once processed. Never withdraw to an address someone else gave you.
          </div>
        </div>
      </Modal>

      <p className="mt-6 flex items-start gap-2 text-xs text-muted">
        <Icon.Info size={15} className="mt-0.5 shrink-0 text-brand-soft" />
        Need help? Visit{" "}
        <Link href="/user/support" className="font-medium text-brand-soft hover:underline">Support</Link>{" "}
        if a withdrawal doesn&apos;t appear after the review window.
      </p>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  tone,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  tone?: "loss";
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className={cn("tabular text-right", tone === "loss" ? "text-loss" : "text-ink")}>{value}</dd>
    </div>
  );
}
