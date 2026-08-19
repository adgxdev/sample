"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAccount } from "@/context/AccountContext";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/icons/Icon";
import type { IconName } from "@/components/icons/Icon";
import { relativeTime } from "@/lib/format";
import type { AppNotification, NotificationType } from "@/types";
import { cn } from "@/lib/cn";

const TYPE_ICON: Record<NotificationType, IconName> = {
  "deposit-received": "Deposit",
  "deposit-confirmed": "CheckCircle",
  "withdrawal-requested": "Withdraw",
  "withdrawal-completed": "CheckCircle",
  "withdrawal-rejected": "Alert",
  "investment-created": "Plans",
  "investment-matured": "Coins",
  "return-credited": "Coins",
  "security-alert": "Shield",
  "support-response": "Support",
  announcement: "Sparkles",
};

const TYPE_TONE: Record<NotificationType, string> = {
  "deposit-received": "bg-gain/10 text-gain",
  "deposit-confirmed": "bg-gain/10 text-gain",
  "withdrawal-requested": "bg-pending/10 text-pending",
  "withdrawal-completed": "bg-gain/10 text-gain",
  "withdrawal-rejected": "bg-loss/10 text-loss",
  "investment-created": "bg-brand/10 text-brand-soft",
  "investment-matured": "bg-gain/10 text-gain",
  "return-credited": "bg-gain/10 text-gain",
  "security-alert": "bg-loss/10 text-loss",
  "support-response": "bg-info/10 text-info",
  announcement: "bg-brand/10 text-brand-soft",
};

type Filter = "all" | "unread";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
];

export default function NotificationsPage() {
  const { state, unread, markRead, markAllRead } = useAccount();
  const [filter, setFilter] = useState<Filter>("all");

  const visible = useMemo(
    () => (filter === "unread" ? state.notifications.filter((n) => !n.read) : state.notifications),
    [state.notifications, filter],
  );

  return (
    <div>
      <PageHeading
        title="Notifications"
        description="Account activity, security alerts and platform updates."
        actions={
          unread > 0 ? (
            <Button variant="secondary" size="sm" onClick={markAllRead}>
              <Icon.Check size={16} />
              Mark all read
            </Button>
          ) : undefined
        }
      />

      <div className="mb-5 -mx-1 overflow-x-auto pb-1 no-scrollbar">
        <Tabs
          items={FILTERS.map((f) => ({
            value: f.value,
            label: f.value === "unread" && unread > 0 ? `${f.label} (${unread})` : f.label,
          }))}
          value={filter}
          onChange={setFilter}
          size="sm"
          layoutId="notif-filter"
        />
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Icon.Bell size={24} />}
          title={filter === "unread" ? "You're all caught up" : "No notifications yet"}
          description={filter === "unread" ? "You have no unread notifications." : "Updates about your account will appear here."}
        />
      ) : (
        <ul className="space-y-2.5">
          {visible.map((n, i) => (
            <NotificationItem key={n.id} n={n} index={i} onRead={() => markRead(n.id)} />
          ))}
        </ul>
      )}
    </div>
  );
}

function NotificationItem({ n, index, onRead }: { n: AppNotification; index: number; onRead: () => void }) {
  const Glyph = Icon[TYPE_ICON[n.type]];

  const inner = (
    <div
      className={cn(
        "card flex items-start gap-3.5 p-4 transition-colors",
        !n.read && "border-brand/25 bg-brand/[0.03]",
        n.href && "hover:border-line-strong/30",
      )}
    >
      <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", TYPE_TONE[n.type])}>
        <Glyph size={19} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-ink">{n.title}</p>
          {!n.read ? <span className="h-2 w-2 shrink-0 rounded-full bg-brand" aria-label="Unread" /> : null}
        </div>
        <p className="mt-0.5 text-sm leading-relaxed text-muted">{n.body}</p>
        <p className="mt-1.5 text-xs text-faint">{relativeTime(n.createdAt)}</p>
      </div>
      {n.href ? <Icon.ChevronRight size={16} className="mt-1 shrink-0 text-faint" /> : null}
    </div>
  );

  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.3) }}
    >
      {n.href ? (
        <Link href={n.href} onClick={onRead} className="focus-ring block rounded-2xl">
          {inner}
        </Link>
      ) : (
        <button onClick={onRead} className="focus-ring block w-full rounded-2xl text-left">
          {inner}
        </button>
      )}
    </motion.li>
  );
}
