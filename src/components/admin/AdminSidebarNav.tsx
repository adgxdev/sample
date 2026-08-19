"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Logo } from "@/components/Logo";
import { Icon } from "@/components/icons/Icon";
import { ADMIN_NAV, type AdminNavItem } from "@/config/admin";
import { cn } from "@/lib/cn";

/** True when `href` matches the current route (nested routes count unless exact). */
export function isActive(pathname: string, href: string, exact?: boolean): boolean {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export type AdminBadgeCounts = Record<NonNullable<AdminNavItem["badge"]>, number>;

/**
 * Admin sidebar — grouped operations nav with live pending-queue badges, plus a
 * footer that links back to the customer app. Rendered inside both the fixed
 * desktop rail and the mobile drawer, so it takes an `onNavigate` to close the
 * drawer on selection.
 */
export function AdminSidebarNav({
  badges,
  onNavigate,
}: {
  badges: AdminBadgeCounts;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center gap-2 px-6">
        <Logo href="/admin" />
        <span className="rounded-md border border-brand/25 bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-soft">
          Admin
        </span>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-4" aria-label="Admin">
        {ADMIN_NAV.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-faint">
              {group.title}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href, item.exact);
                const Glyph = Icon[item.icon];
                const count = item.badge ? badges[item.badge] : 0;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "focus-ring group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        active ? "text-ink" : "text-muted hover:text-ink hover:bg-elevated/50",
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId="admin-sidebar-active"
                          className="absolute inset-0 rounded-xl border border-brand/25 bg-brand/10"
                          transition={{ type: "spring", stiffness: 400, damping: 34 }}
                        />
                      ) : null}
                      <span className={cn("relative z-10 transition-colors", active ? "text-brand-soft" : "text-faint group-hover:text-muted")}>
                        <Glyph size={19} />
                      </span>
                      <span className="relative z-10 flex-1">{item.label}</span>
                      {count > 0 ? (
                        <span
                          className="relative z-10 grid h-5 min-w-[20px] place-items-center rounded-full bg-brand px-1.5 text-[11px] font-semibold text-white"
                          aria-label={`${count} pending`}
                        >
                          {count > 99 ? "99+" : count}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 px-4 pb-5 pt-2">
        <Link
          href="/user/dashboard"
          onClick={onNavigate}
          className="focus-ring flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-elevated/50 hover:text-ink"
        >
          <Icon.Globe size={18} className="text-faint" />
          Customer app
        </Link>
        <p className="mt-3 px-3 text-[11px] leading-relaxed text-faint">
          Demo operations console. Actions post to the ledger and notify customers.
        </p>
      </div>
    </div>
  );
}
