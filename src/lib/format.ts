/**
 * Formatting helpers. Pure functions — safe to unit test and reuse on
 * server and client. Money is always rendered from a numeric source; no
 * component should build currency strings by hand.
 */

const USD = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const USD_COMPACT = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatUsd(n: number, opts?: { compact?: boolean }): string {
  if (!Number.isFinite(n)) return "$0.00";
  return opts?.compact ? USD_COMPACT.format(n) : USD.format(n);
}

/** Signed USD with an explicit + for gains (never rely on color alone). */
export function formatUsdSigned(n: number): string {
  const sign = n > 0 ? "+" : n < 0 ? "−" : "";
  return `${sign}${USD.format(Math.abs(n))}`;
}

export function formatPercent(fraction: number, digits = 2): string {
  if (!Number.isFinite(fraction)) return "0.00%";
  return `${(fraction * 100).toFixed(digits)}%`;
}

export function formatPercentSigned(fraction: number, digits = 2): string {
  const sign = fraction > 0 ? "+" : fraction < 0 ? "−" : "";
  return `${sign}${Math.abs(fraction * 100).toFixed(digits)}%`;
}

const CRYPTO_DECIMALS: Record<string, number> = {
  BTC: 6,
  ETH: 5,
  SOL: 3,
  XRP: 2,
  LTC: 4,
  BNB: 4,
  TRX: 2,
  USDT: 2,
  USDC: 2,
  USD: 2,
};

export function formatAsset(amount: number, symbol: string): string {
  const decimals = CRYPTO_DECIMALS[symbol] ?? 4;
  const value = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: symbol === "USD" ? 2 : 0,
    maximumFractionDigits: decimals,
  }).format(amount);
  return `${value} ${symbol}`;
}

export function formatNumber(n: number, digits = 0): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

export function formatDate(iso: string, opts?: Intl.DateTimeFormatOptions): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", opts ?? { month: "short", day: "2-digit", year: "numeric" });
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diff = Math.round((then - now) / 1000);
  const abs = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });
  if (abs < 60) return rtf.format(Math.round(diff), "second");
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  if (abs < 2592000) return rtf.format(Math.round(diff / 86400), "day");
  return rtf.format(Math.round(diff / 2592000), "month");
}

/** Truncate a wallet address / hash for display: bc1qxy…3f9a */
export function truncateMiddle(value: string, head = 8, tail = 6): string {
  if (value.length <= head + tail + 1) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

/** Clamp + round money to cents to avoid float drift in display math. */
export function roundCents(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}
