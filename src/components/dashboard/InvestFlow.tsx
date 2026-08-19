"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { useAccount } from "@/context/AccountContext";
import { useToast } from "@/context/ToastContext";
import { projectReturn, validateInvestment, type ValidationResult } from "@/lib/returns";
import { planLimits, planRateSummary } from "@/lib/plan-display";
import { formatUsd, formatPercent, formatDate, clamp } from "@/lib/format";
import { nextId } from "@/lib/ledger";
import type { InvestmentPlan } from "@/types";
import type { SeedInvestment } from "@/data/demo";
import { cn } from "@/lib/cn";

/**
 * The core "invest in this plan" experience (PRD §12–§13). Amount entry with
 * live projection, server-style validation, a confirmation step, and posting to
 * the ledger via the account store. Every figure is derived by the returns
 * engine and clearly labeled projected/illustrative — never guaranteed.
 */
export function InvestFlow({ plan }: { plan: InvestmentPlan }) {
  const router = useRouter();
  const { wallet, addInvestment } = useAccount();
  const { success } = useToast();

  const availableUsd = useMemo(
    () => wallet.find((b) => b.asset === "USD")?.available ?? 0,
    [wallet],
  );

  const rate = planRateSummary(plan);
  const limits = planLimits(plan);

  const [amount, setAmount] = useState<string>(String(plan.minInvestment));
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const numeric = Number(amount) || 0;
  const projection = useMemo(() => projectReturn({ principal: numeric, plan }), [numeric, plan]);
  const validation: ValidationResult = useMemo(
    () =>
      validateInvestment({
        amount: numeric,
        availableBalanceUsd: availableUsd,
        plan,
      }),
    [numeric, availableUsd, plan],
  );

  const maturity = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + plan.durationDays);
    return d;
  }, [plan.durationDays]);

  function setPreset(fraction: number) {
    const raw = availableUsd * fraction;
    const max = plan.maxInvestment ?? Infinity;
    const capped = clamp(raw, 0, max);
    setAmount(String(Math.floor(capped)));
  }

  function handleConfirm() {
    setSubmitting(true);
    const now = new Date();
    const investment: SeedInvestment = {
      id: nextId("inv"),
      planId: plan.id,
      planName: plan.name,
      asset: "USD",
      principalAmount: projection.principal,
      startDate: now.toISOString(),
      maturityDate: maturity.toISOString(),
      projectedReturn: projection.projectedReturn,
      realizedReturn: 0,
      fees: projection.fees,
      status: "Active",
      createdAt: now.toISOString(),
    };

    addInvestment(investment, {
      type: "Investment",
      status: "Completed",
      asset: "USD",
      amount: -projection.principal,
      usdValue: projection.principal,
      note: `${plan.name} plan · principal allocated`,
    });

    // Small delay so the confirmation feels considered, then route to the list.
    setTimeout(() => {
      setSubmitting(false);
      setConfirmOpen(false);
      success("Investment created", `${formatUsd(projection.principal)} allocated to the ${plan.name} plan.`);
      router.push("/user/investments");
    }, 650);
  }

  const canInvest = validation.ok && numeric > 0;

  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-ink">Invest in {plan.name}</h3>
          <p className="mt-0.5 text-sm text-muted">
            Available balance: <span className="font-medium text-ink tabular">{formatUsd(availableUsd)}</span>
          </p>
        </div>
        <Badge tone="brand">{rate.perPeriodLabel}</Badge>
      </div>

      {/* Amount input */}
      <label htmlFor="invest-amount" className="mb-1.5 block text-sm font-medium text-ink">
        Amount to invest
      </label>
      <div
        className={cn(
          "flex items-center gap-2 rounded-xl border bg-overlay px-4 transition-colors",
          !validation.ok && numeric > 0 ? "border-loss/50" : "border-line-strong/15 focus-within:border-brand/50",
        )}
      >
        <span className="text-lg font-medium text-faint">$</span>
        <input
          id="invest-amount"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
          className="h-13 w-full bg-transparent font-display text-2xl font-semibold text-ink outline-none tabular placeholder:text-faint"
          placeholder="0"
          aria-describedby="invest-validation"
        />
      </div>

      {/* Presets */}
      <div className="mt-3 flex flex-wrap gap-2">
        {[
          { label: "Min", action: () => setAmount(String(plan.minInvestment)) },
          { label: "25%", action: () => setPreset(0.25) },
          { label: "50%", action: () => setPreset(0.5) },
          { label: "Max", action: () => setPreset(1) },
        ].map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={preset.action}
            className="focus-ring rounded-lg border border-line-strong/15 bg-elevated/60 px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-brand/40 hover:text-ink"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Validation line */}
      <p id="invest-validation" className="mt-3 min-h-[1.25rem] text-sm" aria-live="polite">
        {numeric > 0 && !validation.ok ? (
          <span className="inline-flex items-center gap-1.5 text-loss">
            <Icon.Alert size={15} />
            {validation.message}
          </span>
        ) : numeric > 0 ? (
          <span className="inline-flex items-center gap-1.5 text-gain">
            <Icon.CheckCircle size={15} />
            Ready to invest
          </span>
        ) : (
          <span className="text-faint">Minimum {limits.min} · Maximum {limits.max}</span>
        )}
      </p>

      {/* Projection breakdown */}
      <dl className="mt-5 space-y-2.5 rounded-xl border border-line-strong/10 bg-elevated/40 p-4 text-sm">
        <Row label="Principal" value={formatUsd(projection.principal)} />
        <Row
          label={
            <span className="inline-flex items-center gap-1">
              Projected return
              <span className="text-faint">({rate.isVariable ? "illustrative" : formatPercent(rate.projectedTermFraction)})</span>
            </span>
          }
          value={<span className="text-gain">+{formatUsd(projection.projectedReturn)}</span>}
        />
        <Row label={`Platform fee (${formatPercent(plan.feeRate)})`} value={<span className="text-loss">−{formatUsd(projection.fees)}</span>} />
        <div className="border-t border-line-strong/10 pt-2.5">
          <Row
            label={<span className="font-semibold text-ink">Projected value at maturity</span>}
            value={<span className="font-display text-base font-semibold text-ink">{formatUsd(projection.estimatedTotal)}</span>}
          />
        </div>
        <Row label="Matures on" value={formatDate(maturity.toISOString())} muted />
        <Row label="Lock-in period" value={`${plan.lockPeriodDays} days`} muted />
      </dl>

      <Button
        type="button"
        fullWidth
        size="lg"
        className="mt-5"
        disabled={!canInvest}
        onClick={() => setConfirmOpen(true)}
      >
        Review investment
        <Icon.ArrowRight size={18} />
      </Button>

      {availableUsd < plan.minInvestment ? (
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
          Not enough balance?
          <Link href="/user/deposit" className="font-semibold text-brand-soft hover:text-brand">Add funds</Link>
        </p>
      ) : null}

      <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-relaxed text-faint">
        <Icon.Info size={13} className="mt-px shrink-0" />
        Projected returns are illustrative and not guaranteed. Capital is at risk. Funds are locked for the plan term.
      </p>

      {/* Confirmation modal */}
      <Modal
        open={confirmOpen}
        onClose={() => !submitting && setConfirmOpen(false)}
        title="Confirm investment"
        description="Please review the details before confirming."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={handleConfirm} loading={submitting}>
              {submitting ? "Confirming…" : "Confirm & invest"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl bg-brand/5 p-4">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand/10 text-brand-soft">
              <Icon.Plans size={22} />
            </span>
            <div>
              <p className="font-semibold text-ink">{plan.name} plan</p>
              <p className="text-sm text-muted">{plan.durationDays}-day term · {rate.perPeriodLabel}</p>
            </div>
          </div>

          <dl className="space-y-2.5 text-sm">
            <Row label="Investing" value={<span className="font-semibold text-ink">{formatUsd(projection.principal)}</span>} />
            <Row label="Projected return" value={<span className="text-gain">+{formatUsd(projection.projectedReturn)}</span>} />
            <Row label="Platform fee" value={<span className="text-loss">−{formatUsd(projection.fees)}</span>} />
            <Row label="Projected value at maturity" value={<span className="font-semibold text-ink">{formatUsd(projection.estimatedTotal)}</span>} />
            <Row label="Matures on" value={formatDate(maturity.toISOString())} muted />
          </dl>

          <div className="flex items-start gap-2 rounded-lg border border-pending/25 bg-pending/5 p-3 text-xs leading-relaxed text-pending">
            <Icon.Lock size={15} className="mt-0.5 shrink-0" />
            Your principal will be locked for {plan.lockPeriodDays} days. {plan.earlyWithdrawal === "not-allowed"
              ? "Early withdrawal is not available for this plan."
              : plan.earlyWithdrawal === "penalty"
                ? `Early withdrawal incurs a ${formatPercent(plan.earlyWithdrawalPenaltyRate ?? 0)} penalty.`
                : "Early withdrawal is available."}
          </div>
        </div>
      </Modal>
    </div>
  );
}

function Row({
  label,
  value,
  muted = false,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className={muted ? "text-faint" : "text-muted"}>{label}</dt>
      <dd className={cn("tabular text-right", muted ? "text-muted" : "text-ink")}>{value}</dd>
    </div>
  );
}
