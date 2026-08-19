"use client";

import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatUsd, formatAsset } from "@/lib/format";
import { getAsset } from "@/data/plans";
import type { WalletBalance } from "@/types";
import { cn } from "@/lib/cn";

const ASSET_TINT: Record<string, string> = {
  USD: "bg-gain/10 text-gain",
  BTC: "bg-pending/10 text-pending",
  ETH: "bg-info/10 text-info",
  USDT: "bg-gain/10 text-gain",
  USDC: "bg-info/10 text-info",
  SOL: "bg-brand/10 text-brand-soft",
};

/**
 * Wallet balances by asset (PRD §42). Balances are derived (available +
 * reserved); we surface both so a user understands why funds may be locked.
 */
export function WalletBalances({ balances }: { balances: WalletBalance[] }) {
  const sorted = [...balances].sort((a, b) => b.usdValue - a.usdValue);

  return (
    <div className="card p-5 sm:p-6">
      <CardHeader
        title="Wallet balances"
        subtitle="Derived from your ledger"
        action={
          <Link
            href="/user/deposit"
            className="focus-ring inline-flex items-center gap-1 rounded-lg text-sm font-medium text-brand-soft hover:text-brand"
          >
            Add funds
            <Icon.ArrowRight size={14} />
          </Link>
        }
      />

      {sorted.length === 0 ? (
        <EmptyState
          icon={<Icon.Wallet size={22} />}
          title="No balances yet"
          description="Fund your account to start investing."
          compact
        />
      ) : (
        <ul className="divide-y divide-line-strong/[0.07]">
          {sorted.map((b) => {
            const asset = getAsset(b.asset);
            return (
              <li key={b.asset} className="flex items-center gap-3 py-3">
                <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg text-xs font-bold", ASSET_TINT[b.asset] ?? "bg-elevated text-muted")}>
                  {b.asset === "USD" ? "$" : b.asset.slice(0, 2)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">{asset?.name ?? b.asset}</p>
                  <p className="text-xs text-faint tabular">
                    {formatAsset(b.available, b.asset)}
                    {b.reserved > 1e-9 ? <span className="text-pending"> · {formatAsset(b.reserved, b.asset)} reserved</span> : null}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold text-ink tabular">{formatUsd(b.usdValue)}</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
