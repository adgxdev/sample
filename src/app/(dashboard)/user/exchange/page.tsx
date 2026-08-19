"use client";

import { useCallback, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAccount } from "@/context/AccountContext";
import { useToast } from "@/context/ToastContext";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { Countdown } from "@/components/ui/Countdown";
import { Icon } from "@/components/icons/Icon";
import { isQuoteValid, quoteSecondsLeft } from "@/lib/quote";
import { formatUsd, formatAsset, formatNumber, roundCents } from "@/lib/format";
import { getAsset } from "@/data/plans";
import type { AssetSymbol, ExchangeQuote } from "@/types";
import { cn } from "@/lib/cn";

const EXCHANGEABLE: AssetSymbol[] = ["USD", "BTC", "ETH", "USDT", "USDC", "SOL", "XRP", "BNB", "TRX", "LTC"];

export default function ExchangePage() {
  const { wallet, rates, postTransactions } = useAccount();
  const { success } = useToast();

  const [from, setFrom] = useState<AssetSymbol>("USD");
  const [to, setTo] = useState<AssetSymbol>("BTC");
  const [amount, setAmount] = useState<string>("");
  const [quote, setQuote] = useState<ExchangeQuote | null>(null);
  const [expired, setExpired] = useState(false);
  const [loading, setLoading] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const numeric = Number(amount) || 0;

  const balance = useMemo(
    () => wallet.find((b) => b.asset === from)?.available ?? 0,
    [wallet, from],
  );

  const insufficient = numeric > balance;
  const sameAsset = from === to;

  // Any change to inputs invalidates the standing quote.
  const resetQuote = useCallback(() => {
    setQuote(null);
    setExpired(false);
    setQuoteError(null);
  }, []);

  function swap() {
    setFrom(to);
    setTo(from);
    setAmount("");
    resetQuote();
  }

  async function getQuote() {
    if (numeric <= 0 || sameAsset || insufficient) return;
    setLoading(true);
    setQuoteError(null);
    try {
      const res = await fetch("/api/exchange/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, fromAmount: numeric }),
      });
      const json = await res.json();
      if (!json.ok) {
        setQuoteError(json.error ?? "Unable to fetch a quote.");
        setQuote(null);
      } else {
        setQuote(json.data as ExchangeQuote);
        setExpired(false);
      }
    } catch {
      setQuoteError("Network error — please try again.");
      setQuote(null);
    } finally {
      setLoading(false);
    }
  }

  function execute() {
    if (!quote || expired || !isQuoteValid(quote)) {
      setExpired(true);
      return;
    }
    setExecuting(true);
    const fromRate = rates[from] ?? 0;
    const toRate = rates[to] ?? 0;
    const fromUsd = roundCents(quote.fromAmount * fromRate);
    const toUsd = roundCents(quote.toAmount * toRate);

    // Exchange = two internal legs (debit source, credit destination) plus the
    // platform fee, mirroring the seed history. Legs net to zero in total value.
    setTimeout(() => {
      postTransactions([
        {
          type: "Exchange",
          status: "Completed",
          asset: from,
          amount: -quote.fromAmount,
          usdValue: fromUsd,
          note: `Exchange ${from} → ${to}`,
        },
        {
          type: "Exchange",
          status: "Completed",
          asset: to,
          amount: quote.toAmount,
          usdValue: toUsd,
          note: `Exchange ${from} → ${to}`,
        },
        ...(quote.platformFee > 0
          ? [
              {
                type: "Fee" as const,
                status: "Completed" as const,
                asset: "USD" as AssetSymbol,
                amount: -quote.platformFee,
                usdValue: quote.platformFee,
                note: "Exchange platform fee",
              },
            ]
          : []),
      ]);
      setExecuting(false);
      resetQuote();
      setAmount("");
      success("Exchange complete", `Received ${formatAsset(quote.toAmount, to)}.`);
    }, 800);
  }

  const canQuote = numeric > 0 && !sameAsset && !insufficient && !loading;

  return (
    <div>
      <PageHeading
        title="Exchange"
        description="Convert between assets at a live, time-boxed rate. Quotes expire quickly — you can only trade on a fresh rate."
      />

      <div className="mx-auto max-w-xl">
        <div className="card p-5 sm:p-6">
          {/* From */}
          <div className="rounded-2xl border border-line-strong/12 bg-elevated/40 p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="ex-from" className="text-xs font-medium uppercase tracking-wide text-faint">You send</label>
              <span className="text-xs text-muted">
                Balance: <span className="font-medium text-ink tabular">{formatAsset(balance, from)}</span>
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <input
                inputMode="decimal"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value.replace(/[^0-9.]/g, ""));
                  resetQuote();
                }}
                placeholder="0.00"
                aria-label={`Amount of ${from} to send`}
                className="min-w-0 flex-1 bg-transparent font-display text-2xl font-semibold text-ink outline-none tabular placeholder:text-faint"
              />
              <div className="w-32 shrink-0">
                <Select
                  id="ex-from"
                  value={from}
                  onChange={(e) => {
                    setFrom(e.target.value as AssetSymbol);
                    resetQuote();
                  }}
                  aria-label="Asset to send"
                >
                  {EXCHANGEABLE.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </Select>
              </div>
            </div>
            {insufficient ? (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-loss">
                <Icon.Alert size={13} /> Exceeds your {from} balance
              </p>
            ) : null}
          </div>

          {/* Swap */}
          <div className="relative z-10 -my-2.5 flex justify-center">
            <button
              type="button"
              onClick={swap}
              className="focus-ring grid h-10 w-10 place-items-center rounded-full border border-line-strong/15 bg-surface text-brand-soft shadow-sm transition-transform hover:rotate-180 hover:border-brand/40"
              aria-label="Swap assets"
            >
              <Icon.Repeat size={18} />
            </button>
          </div>

          {/* To */}
          <div className="rounded-2xl border border-line-strong/12 bg-elevated/40 p-4">
            <label htmlFor="ex-to" className="text-xs font-medium uppercase tracking-wide text-faint">You receive (estimated)</label>
            <div className="mt-2 flex items-center gap-3">
              <span className="min-w-0 flex-1 truncate font-display text-2xl font-semibold text-ink tabular">
                {quote && !expired ? formatNumber(quote.toAmount, decimalsFor(to)) : "—"}
              </span>
              <div className="w-32 shrink-0">
                <Select
                  id="ex-to"
                  value={to}
                  onChange={(e) => {
                    setTo(e.target.value as AssetSymbol);
                    resetQuote();
                  }}
                  aria-label="Asset to receive"
                >
                  {EXCHANGEABLE.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </Select>
              </div>
            </div>
          </div>

          {sameAsset ? (
            <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-pending">
              <Icon.Info size={15} /> Choose two different assets.
            </p>
          ) : null}
          {quoteError ? (
            <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-loss" role="alert">
              <Icon.Alert size={15} /> {quoteError}
            </p>
          ) : null}

          {/* Quote details */}
          <AnimatePresence mode="wait">
            {quote ? (
              <motion.div
                key={quote.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <dl className="mt-4 space-y-2.5 rounded-xl border border-line-strong/10 bg-overlay/50 p-4 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted">Rate</dt>
                    <dd className="text-ink tabular">
                      1 {from} = {formatNumber(quote.rate, decimalsFor(to))} {to}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted">Platform fee (0.10%)</dt>
                    <dd className="text-loss tabular">−{formatUsd(quote.platformFee)}</dd>
                  </div>
                  {quote.networkFee > 0 ? (
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-muted">Network fee</dt>
                      <dd className="text-loss tabular">{formatAsset(quote.networkFee, to)}</dd>
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between gap-4 border-t border-line-strong/10 pt-2.5">
                    <dt className="font-medium text-ink">Quote expires in</dt>
                    <dd>
                      {expired ? (
                        <span className="text-sm font-medium text-loss">Expired</span>
                      ) : (
                        <Countdown
                          target={quote.expiresAt}
                          onExpire={() => setExpired(true)}
                          render={(s) => (
                            <span className={cn("tabular text-sm font-semibold", s <= 5 ? "text-loss" : "text-ink")}>
                              {s}s
                            </span>
                          )}
                        />
                      )}
                    </dd>
                  </div>
                </dl>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Action */}
          {quote && !expired ? (
            <Button fullWidth size="lg" className="mt-5" onClick={execute} loading={executing} disabled={!isQuoteValid(quote)}>
              {executing ? "Exchanging…" : `Exchange ${from} → ${to}`}
            </Button>
          ) : quote && expired ? (
            <Button fullWidth size="lg" className="mt-5" variant="outline" onClick={getQuote} loading={loading}>
              <Icon.Repeat size={17} />
              Refresh quote
            </Button>
          ) : (
            <Button fullWidth size="lg" className="mt-5" onClick={getQuote} disabled={!canQuote} loading={loading}>
              {loading ? "Fetching rate…" : "Get quote"}
            </Button>
          )}

          <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-relaxed text-faint">
            <Icon.Info size={13} className="mt-px shrink-0" />
            Rates are indicative and refresh every {Math.round((quote ? quoteSecondsLeft(quote, quote.createdAt) : 20))} seconds. The executed rate is the one shown on the confirmed quote.
          </p>
        </div>
      </div>
    </div>
  );
}

function decimalsFor(symbol: AssetSymbol): number {
  const asset = getAsset(symbol);
  if (!asset) return 4;
  if (asset.kind === "fiat" || asset.kind === "stablecoin") return 2;
  return symbol === "BTC" ? 6 : symbol === "ETH" ? 5 : 4;
}
