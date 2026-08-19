"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { Icon } from "@/components/icons/Icon";
import { useAccount } from "@/context/AccountContext";
import { relativeTime } from "@/lib/format";
import type { NotificationType } from "@/types";
import { cn } from "@/lib/cn";

const TYPE_ICON: Record<NotificationType, keyof typeof Icon> = {
  "deposit-received": "Deposit",
  "deposit-confirmed": "CheckCircle",
  "withdrawal-requested": "Withdraw",
  "withdrawal-completed": "CheckCircle",
  "withdrawal-rejected": "Alert",
  "investment-created": "Plans",
  "investment-matured": "Coins",
  "return-credited": "Coins",
  "security-alert": "ShieldLock",
  "support-response": "Support",
  announcement: "Info",
};

const TYPE_TONE: Partial<Record<NotificationType, string>> = {
  "security-alert": "bg-pending/10 text-pending",
  "withdrawal-rejected": "bg-loss/10 text-loss",
  "return-credited": "bg-gain/10 text-gain",
  "deposit-confirmed": "bg-gain/10 text-gain",
};

/**
 * Notification bell + panel (PRD §44). Reads unread state from the account
 * store; marking read is a derived action, never a raw data mutation from the UI.
 */
export function NotificationBell() {
  const { state, unread, markRead, markAllRead } = useAccount();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const recent = state.notifications.slice(0, 6);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="focus-ring relative grid h-9 w-9 place-items-center rounded-lg text-muted transition-colors hover:bg-elevated hover:text-ink"
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        aria-haspopup="true"
        aria-expanded={open}
      >
        <Icon.Bell size={19} />
        {unread > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-loss px-1 text-[10px] font-bold text-white ring-2 ring-surface">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line-strong/15 bg-overlay shadow-2xl"
            role="dialog"
            aria-label="Notifications"
          >
            <div className="flex items-center justify-between border-b border-line-strong/10 px-4 py-3">
              <p className="text-sm font-semibold text-ink">Notifications</p>
              {unread > 0 ? (
                <button
                  onClick={() => markAllRead()}
                  className="focus-ring rounded text-xs font-medium text-brand-soft hover:text-brand"
                >
                  Mark all read
                </button>
              ) : null}
            </div>

            {recent.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-muted">You&apos;re all caught up.</div>
            ) : (
              <ul className="max-h-[22rem] divide-y divide-line-strong/[0.07] overflow-y-auto">
                {recent.map((n) => {
                  const Glyph = Icon[TYPE_ICON[n.type] ?? "Info"];
                  const body = (
                    <div className="flex gap-3">
                      <span className={cn("mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg", TYPE_TONE[n.type] ?? "bg-elevated text-muted")}>
                        <Glyph size={16} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-2 text-sm font-medium text-ink">
                          <span className="truncate">{n.title}</span>
                          {!n.read ? <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" /> : null}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">{n.body}</p>
                        <p className="mt-1 text-[11px] text-faint">{relativeTime(n.createdAt)}</p>
                      </div>
                    </div>
                  );
                  return (
                    <li key={n.id} className={cn(!n.read && "bg-brand/[0.03]")}>
                      {n.href ? (
                        <Link
                          href={n.href}
                          onClick={() => { markRead(n.id); setOpen(false); }}
                          className="focus-ring block px-4 py-3 transition-colors hover:bg-elevated/50"
                        >
                          {body}
                        </Link>
                      ) : (
                        <button
                          onClick={() => markRead(n.id)}
                          className="focus-ring block w-full px-4 py-3 text-left transition-colors hover:bg-elevated/50"
                        >
                          {body}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="border-t border-line-strong/10 p-2">
              <Link
                href="/user/notifications"
                onClick={() => setOpen(false)}
                className="focus-ring flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-brand-soft hover:bg-elevated"
              >
                View all notifications
                <Icon.ArrowRight size={14} />
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
