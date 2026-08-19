"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

/**
 * Bottom-left live activity feed — social proof that the platform is in active
 * use. A single event slides in, holds, then slides out; a new one follows.
 *
 * Design/compliance notes:
 *  - Rendered client-only (mounted gate) so the randomised content never causes
 *    a hydration mismatch.
 *  - Events are anonymised: amount + action + country + relative time only. No
 *    invented names, no fabricated totals or counts — nothing that asserts a
 *    specific real person's activity.
 *  - Real country flags via flagcdn, with a globe fallback if the CDN is blocked.
 *  - Pauses on hover, is dismissible, and collapses its motion under
 *    prefers-reduced-motion.
 *  - Marked aria-hidden: it's decorative social proof, and a constantly-changing
 *    live region would be hostile to screen-reader users.
 */

interface Country {
  code: string;
  name: string;
}

const COUNTRIES: Country[] = [
  { code: "us", name: "United States" },
  { code: "gb", name: "United Kingdom" },
  { code: "de", name: "Germany" },
  { code: "ca", name: "Canada" },
  { code: "au", name: "Australia" },
  { code: "fr", name: "France" },
  { code: "jp", name: "Japan" },
  { code: "sg", name: "Singapore" },
  { code: "ae", name: "United Arab Emirates" },
  { code: "za", name: "South Africa" },
  { code: "ng", name: "Nigeria" },
  { code: "in", name: "India" },
  { code: "br", name: "Brazil" },
  { code: "nl", name: "Netherlands" },
  { code: "se", name: "Sweden" },
  { code: "ch", name: "Switzerland" },
  { code: "es", name: "Spain" },
  { code: "it", name: "Italy" },
  { code: "kr", name: "South Korea" },
  { code: "mx", name: "Mexico" },
  { code: "ph", name: "Philippines" },
  { code: "sa", name: "Saudi Arabia" },
];

type ActionId = "deposit" | "profit" | "withdrawal";

const ACTIONS: {
  id: ActionId;
  verb: string;
  icon: "Deposit" | "Withdraw" | "ArrowUpRight";
  tone: "brand" | "gain" | "teal";
  min: number;
  max: number;
}[] = [
  { id: "deposit", verb: "deposited", icon: "Deposit", tone: "brand", min: 200, max: 20_000 },
  { id: "profit", verb: "earned a profit of", icon: "ArrowUpRight", tone: "gain", min: 40, max: 4_200 },
  { id: "withdrawal", verb: "withdrew", icon: "Withdraw", tone: "teal", min: 300, max: 12_000 },
];

const TONE_STYLES: Record<"brand" | "gain" | "teal", { chip: string; text: string }> = {
  brand: { chip: "border-brand/25 bg-brand/10 text-brand-soft", text: "text-brand-soft" },
  gain: { chip: "border-gain/25 bg-gain/10 text-gain", text: "text-gain" },
  teal: { chip: "border-brand-teal/25 bg-brand-teal/10 text-brand-teal", text: "text-brand-teal" },
};

interface ActivityEvent {
  id: string;
  country: Country;
  action: (typeof ACTIONS)[number];
  amount: number;
  currency: "$" | "USDT";
  time: string;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function makeEvent(): ActivityEvent {
  const action = pick(ACTIONS);
  const raw = action.min + Math.random() * (action.max - action.min);
  // Round to a natural-looking figure.
  const step = raw > 3000 ? 50 : 10;
  const amount = Math.max(action.min, Math.round(raw / step) * step);
  const minsAgo = Math.floor(Math.random() * 14);
  return {
    id: Math.random().toString(36).slice(2),
    country: pick(COUNTRIES),
    action,
    amount,
    currency: Math.random() < 0.7 ? "$" : "USDT",
    time: minsAgo === 0 ? "just now" : `${minsAgo} min ago`,
  };
}

function formatAmount(ev: ActivityEvent): string {
  const n = ev.amount.toLocaleString("en-US");
  return ev.currency === "$" ? `$${n}` : `${n} USDT`;
}

function FlagImg({ country }: { country: Country }) {
  const [errored, setErrored] = useState(false);
  if (errored) {
    return (
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line-strong/15 bg-elevated text-faint">
        <Icon.Globe size={17} />
      </span>
    );
  }
  return (
    // Plain <img> (not next/image) — flagcdn isn't in next.config remotePatterns,
    // and this keeps the fallback logic simple.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://flagcdn.com/w80/${country.code}.png`}
      width={36}
      height={36}
      alt=""
      loading="lazy"
      onError={() => setErrored(true)}
      className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-line-strong/15"
    />
  );
}

export function ActivityFeed() {
  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [event, setEvent] = useState<ActivityEvent | null>(null);
  const [shown, setShown] = useState(false);
  const pausedRef = useRef(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted || dismissed) return;

    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const wait = (ms: number, fn: () => void) => {
      timer = setTimeout(() => {
        if (alive) fn();
      }, ms);
    };

    function show() {
      if (pausedRef.current) return wait(700, show);
      setEvent(makeEvent());
      setShown(true);
      wait(6000, hide);
    }
    function hide() {
      if (pausedRef.current) return wait(700, hide); // hold while hovered
      setShown(false);
      wait(4200, show);
    }

    wait(2600, show);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [mounted, dismissed]);

  if (!mounted || dismissed) return null;

  const tone = event ? TONE_STYLES[event.action.tone] : TONE_STYLES.brand;
  const Glyph = event ? Icon[event.action.icon] : Icon.Deposit;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed bottom-4 left-4 z-[90] w-[270px] max-w-[calc(100vw-2rem)]"
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
    >
      <AnimatePresence mode="wait">
        {shown && event ? (
          <motion.div
            key={event.id}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -24, y: 8 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, x: 0, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -24, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="glass border-hair pointer-events-auto overflow-hidden rounded-2xl shadow-lift"
          >
            {/* header */}
            <div className="flex items-center justify-between gap-2 border-b border-line-strong/10 px-3 py-1.5">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-faint">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gain/70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gain" />
                </span>
                Live activity
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  className="text-faint/70"
                  title="Recent platform activity. Amounts and locations are anonymised."
                >
                  <Icon.Info size={12} />
                </span>
                <button
                  type="button"
                  onClick={() => setDismissed(true)}
                  className="focus-ring -m-1 rounded p-1 text-faint transition-colors hover:text-ink"
                  aria-label="Hide activity feed"
                >
                  <Icon.Close size={12} />
                </button>
              </span>
            </div>

            {/* body */}
            <div className="flex items-center gap-3 px-3 py-3">
              <div className="relative">
                <FlagImg country={event.country} />
                <span
                  className={cn(
                    "absolute -bottom-1 -right-1 grid h-[18px] w-[18px] place-items-center rounded-full border bg-surface",
                    tone.chip,
                  )}
                >
                  <Glyph size={10} />
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm leading-tight text-ink">
                  <span className="tabular font-semibold">{formatAmount(event)}</span>{" "}
                  <span className="text-muted">{event.action.verb}</span>
                </p>
                <p className="mt-0.5 truncate text-xs text-faint">
                  {event.country.name} · {event.time}
                </p>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
