import { cn } from "@/lib/cn";
import type {
  DepositStatus,
  InvestmentStatus,
  RiskLevel,
  TransactionStatus,
  WithdrawalStatus,
} from "@/types";

/**
 * Badge (PRD §53/§54). Status is never communicated by color alone — every
 * badge pairs a hue with a text label and, for financial statuses, a dot glyph.
 */

type Tone = "neutral" | "gain" | "loss" | "pending" | "info" | "brand";

const TONES: Record<Tone, string> = {
  neutral: "bg-elevated text-muted border-line-strong/15",
  gain: "bg-gain/10 text-gain border-gain/25",
  loss: "bg-loss/10 text-loss border-loss/25",
  pending: "bg-pending/10 text-pending border-pending/25",
  info: "bg-info/10 text-info border-info/25",
  brand: "bg-brand/10 text-brand-soft border-brand/25",
};

export function Badge({
  tone = "neutral",
  children,
  dot = false,
  className,
}: {
  tone?: Tone;
  children: React.ReactNode;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        TONES[tone],
        className,
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}

/** Maps a transaction/investment/etc. status to a consistent tone. */
export function statusTone(
  status: TransactionStatus | InvestmentStatus | DepositStatus | WithdrawalStatus | string,
): Tone {
  switch (status) {
    case "Completed":
    case "Matured":
    case "Active":
      return "gain";
    case "Failed":
    case "Rejected":
    case "Cancelled":
    case "Suspended":
    case "Expired":
      return "loss";
    case "Pending":
    case "Processing":
    case "Confirming":
    case "Awaiting Payment":
    case "Payment Detected":
      return "pending";
    case "Open":
      return "info";
    default:
      return "neutral";
  }
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={statusTone(status)} dot>
      {status}
    </Badge>
  );
}

const RISK_TONE: Record<RiskLevel, Tone> = {
  Conservative: "info",
  Moderate: "gain",
  Balanced: "brand",
  Growth: "pending",
  High: "loss",
};

export function RiskBadge({ level }: { level: RiskLevel }) {
  return <Badge tone={RISK_TONE[level]}>{level} risk</Badge>;
}
