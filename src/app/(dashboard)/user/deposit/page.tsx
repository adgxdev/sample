"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAccount } from "@/context/AccountContext";
import { useToast } from "@/context/ToastContext";
import { DEPOSIT_METHODS } from "@/data/deposit";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { QRCode } from "@/components/ui/QRCode";
import { CopyButton } from "@/components/ui/CopyButton";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/icons/Icon";
import { formatUsd, formatAsset, truncateMiddle } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { AssetSymbol, DepositMethod } from "@/types";

export default function DepositPage() {
  const { rates, postTransactions } = useAccount();
  const { success, info } = useToast();

  const [methodId, setMethodId] = useState<string>(DEPOSIT_METHODS[0].id);
  const [amount, setAmount] = useState<string>("");
  const [simulating, setSimulating] = useState(false);

  const method = useMemo(
    () => DEPOSIT_METHODS.find((m) => m.id === methodId) ?? DEPOSIT_METHODS[0],
    [methodId],
  );

  const rate = rates[method.asset as keyof typeof rates] ?? 0;
  const usdValue = (Number(amount) || 0) * rate;

  function simulateDeposit() {
    const assetAmount = Number(amount) || 0;
    if (assetAmount <= 0) {
      info("Enter an amount", "Add the amount you're depositing to simulate a confirmation.");
      return;
    }
    setSimulating(true);
    // Demo-only: in production a deposit is confirmed by the payments/chain
    // watcher, never by the client. Here we post a settled credit so the wallet
    // and ledger stay interactive in the prototype.
    setTimeout(() => {
      postTransactions([
        {
          type: "Deposit",
          status: "Completed",
          asset: method.asset as AssetSymbol,
          amount: assetAmount,
          usdValue,
          network: method.network,
          note: `${method.label} deposit · demo confirmation`,
        },
      ]);
      setSimulating(false);
      setAmount("");
      success(
        "Deposit credited",
        `${formatAsset(assetAmount, method.asset)} added to your wallet (demo).`,
      );
    }, 900);
  }

  return (
    <div>
      <PageHeading
        title="Deposit funds"
        description="Send crypto to your unique address to fund your wallet. Always confirm the asset and network before sending."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* Left: method + address */}
        <div className="xl:col-span-3">
          {/* Method selector */}
          <fieldset>
            <legend className="mb-2.5 text-sm font-medium text-ink">Choose an asset to deposit</legend>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {DEPOSIT_METHODS.map((m) => (
                <MethodOption
                  key={m.id}
                  method={m}
                  selected={m.id === methodId}
                  onSelect={() => setMethodId(m.id)}
                />
              ))}
            </div>
          </fieldset>

          {/* Address panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={method.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="card mt-5 p-5 sm:p-6"
            >
              <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                <div className="shrink-0">
                  <QRCode value={method.address ?? ""} size={168} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-lg font-semibold text-ink">Deposit {method.label}</h3>
                    <Badge tone="brand">{method.network}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    Scan the code or copy the address below. Only send{" "}
                    <span className="font-medium text-ink">{method.asset}</span> on the{" "}
                    <span className="font-medium text-ink">{method.network}</span> network.
                  </p>

                  <label htmlFor="deposit-address" className="mt-4 block text-xs font-medium uppercase tracking-wide text-faint">
                    Your {method.asset} address
                  </label>
                  <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-line-strong/15 bg-overlay px-3 py-2.5">
                    <code
                      id="deposit-address"
                      className="min-w-0 flex-1 truncate font-mono text-sm text-ink"
                      title={method.address}
                    >
                      {truncateMiddle(method.address ?? "", 12, 10)}
                    </code>
                    <CopyButton value={method.address ?? ""} label="Copy" className="shrink-0" />
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-muted">Minimum deposit</dt>
                      <dd className="mt-0.5 font-medium text-ink tabular">{formatUsd(method.minimumUsd)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted">Fees</dt>
                      <dd className="mt-0.5 font-medium text-ink">{method.feeLabel}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Network warning */}
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-pending/25 bg-pending/5 p-3.5 text-sm text-pending">
                <Icon.Alert size={17} className="mt-0.5 shrink-0" />
                <p className="leading-relaxed">
                  Sending any asset other than {method.asset}, or using the wrong network, may result in permanent loss.
                  This is a demo address — do not send real funds.
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Demo simulate */}
          <div className="card mt-5 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-ink">Simulate a confirmed deposit</h3>
                <p className="mt-0.5 text-xs text-muted">Prototype helper — credits your wallet so you can try the flows.</p>
              </div>
              <Badge tone="neutral">Demo</Badge>
            </div>
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <div className="flex flex-1 items-center gap-2 rounded-xl border border-line-strong/15 bg-overlay px-3.5">
                <input
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
                  placeholder={`Amount in ${method.asset}`}
                  aria-label={`Deposit amount in ${method.asset}`}
                  className="h-11 w-full bg-transparent text-sm text-ink outline-none tabular placeholder:text-faint"
                />
                <span className="shrink-0 text-sm font-medium text-faint">{method.asset}</span>
              </div>
              <Button onClick={simulateDeposit} loading={simulating} className="sm:w-auto">
                {simulating ? "Confirming…" : "Simulate deposit"}
              </Button>
            </div>
            {usdValue > 0 ? (
              <p className="mt-2 text-xs text-muted tabular">≈ {formatUsd(usdValue)} at current demo rate</p>
            ) : null}
          </div>
        </div>

        {/* Right: how it works */}
        <div className="xl:col-span-2">
          <div className="card p-5 sm:p-6 xl:sticky xl:top-24">
            <h3 className="font-display text-base font-semibold text-ink">How deposits work</h3>
            <ol className="mt-4 space-y-4">
              {[
                { t: "Pick your asset", d: "Choose the crypto and network you want to deposit." },
                { t: "Send to your address", d: "Copy the address or scan the QR from your wallet or exchange." },
                { t: "Wait for confirmations", d: "Deposits are credited automatically once confirmed on-chain." },
                { t: "Start investing", d: "Your balance updates and is ready to allocate to a plan." },
              ].map((step, i) => (
                <li key={step.t} className="flex gap-3.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand/10 text-xs font-semibold text-brand-soft tabular">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-ink">{step.t}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">{step.d}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-line-strong/10 bg-elevated/40 p-3.5 text-xs leading-relaxed text-muted">
              <Icon.Shield size={16} className="mt-0.5 shrink-0 text-brand-soft" />
              Never share your login or 2FA codes. Meridian will never ask you to send funds to a different address.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MethodOption({
  method,
  selected,
  onSelect,
}: {
  method: DepositMethod;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "focus-ring relative flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors",
        selected
          ? "border-brand/50 bg-brand/5"
          : "border-line-strong/15 hover:border-line-strong/30 hover:bg-elevated/50",
      )}
    >
      <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
        {method.asset}
        {selected ? <Icon.CheckCircle size={15} className="text-brand-soft" /> : null}
      </span>
      <span className="text-xs text-muted">{method.network}</span>
    </button>
  );
}
