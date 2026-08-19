"use client";

import { Icon } from "@/components/icons/Icon";
import { StatusBadge } from "@/components/ui/Badge";
import { formatUsd, formatAsset, relativeTime } from "@/lib/format";
import { TX_ICON, TX_ICON_TONE, txDirection, DIRECTION_SIGN, DIRECTION_TEXT } from "@/lib/tx-display";
import type { Transaction } from "@/types";
import { cn } from "@/lib/cn";

/**
 * A single transaction row (PRD §43). Shared between the dashboard's recent
 * list and the full transactions table. Amount sign + color come from the
 * ledger amount; USD value is shown as the secondary figure.
 */
export function TransactionRow({
  tx,
  onClick,
  showStatus = true,
}: {
  tx: Transaction;
  onClick?: () => void;
  showStatus?: boolean;
}) {
  const dir = txDirection(tx.amount);
  const Glyph = Icon[TX_ICON[tx.type]];

  const body = (
    <>
      <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", TX_ICON_TONE[tx.type])}>
        <Glyph size={19} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-sm font-medium text-ink">
          <span className="truncate">{tx.type}</span>
        </p>
        <p className="mt-0.5 truncate text-xs text-faint">
          {relativeTime(tx.createdAt)}
          {tx.network ? ` · ${tx.network}` : ""}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className={cn("text-sm font-semibold tabular", DIRECTION_TEXT[dir])}>
          {DIRECTION_SIGN[dir]}
          {formatAsset(Math.abs(tx.amount), tx.asset)}
        </p>
        {tx.asset !== "USD" ? (
          <p className="mt-0.5 text-xs text-faint tabular">{formatUsd(tx.usdValue)}</p>
        ) : null}
        {showStatus && tx.status !== "Completed" ? (
          <div className="mt-1 flex justify-end">
            <StatusBadge status={tx.status} />
          </div>
        ) : null}
      </div>
    </>
  );

  if (onClick) {
    return (
      <button
        onClick={onClick}
        className="focus-ring flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-elevated/50"
      >
        {body}
      </button>
    );
  }
  return <div className="flex items-center gap-3 px-2 py-2.5">{body}</div>;
}
