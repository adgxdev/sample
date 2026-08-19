"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Dropdown, MenuItem } from "@/components/ui/Dropdown";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { Avatar } from "@/components/dashboard/Avatar";
import { useAuth } from "@/context/AuthContext";
import { useAccount } from "@/context/AccountContext";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/cn";

/**
 * Dashboard top bar (PRD §40). Holds the mobile menu trigger, the page title,
 * a quick "New investment" CTA, theme toggle, notifications, and the account
 * menu. Sticky so actions stay reachable while scrolling long tables.
 */
export function Topbar({ title, onOpenMenu }: { title: string; onOpenMenu: () => void }) {
  const router = useRouter();
  const { logout } = useAuth();
  const { state } = useAccount();
  const { info } = useToast();
  const [signingOut, setSigningOut] = useState(false);
  const { user } = state;

  function handleLogout() {
    setSigningOut(true);
    info("Signed out", "You've been signed out of the demo.");
    logout();
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line-strong/10 bg-canvas/80 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          onClick={onOpenMenu}
          className="focus-ring grid h-9 w-9 place-items-center rounded-lg text-muted transition-colors hover:bg-elevated hover:text-ink lg:hidden"
          aria-label="Open navigation"
        >
          <Icon.Menu size={22} />
        </button>

        <h1 className="min-w-0 flex-1 truncate font-display text-lg font-semibold text-ink">{title}</h1>

        <Link
          href="/user/plans"
          className="focus-ring hidden items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white shadow-[0_8px_24px_-10px_rgb(var(--c-brand)/0.7)] transition-all hover:brightness-110 active:scale-[0.98] sm:inline-flex"
        >
          <Icon.Sparkles size={16} />
          New investment
        </Link>

        <ThemeToggle />
        <NotificationBell />

        <Dropdown
          align="right"
          trigger={({ toggle, open }) => (
            <button
              onClick={toggle}
              className={cn(
                "focus-ring flex items-center gap-2 rounded-xl p-1 pr-2 transition-colors hover:bg-elevated",
                open && "bg-elevated",
              )}
              aria-label="Account menu"
            >
              <Avatar firstName={user.firstName} lastName={user.lastName} />
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-medium leading-tight text-ink">{user.firstName} {user.lastName}</span>
                <span className="block text-xs leading-tight text-faint">@{user.username}</span>
              </span>
              <Icon.ChevronDown size={16} className="hidden text-faint sm:block" />
            </button>
          )}
        >
          {(close) => (
            <>
              <div className="border-b border-line-strong/10 px-2.5 py-2">
                <p className="truncate text-sm font-medium text-ink">{user.firstName} {user.lastName}</p>
                <p className="truncate text-xs text-faint">{user.email}</p>
              </div>
              <div className="py-1">
                <MenuItem icon={<Icon.User size={16} />} onClick={() => { close(); router.push("/user/profile"); }}>
                  Profile & security
                </MenuItem>
                <MenuItem icon={<Icon.Transactions size={16} />} onClick={() => { close(); router.push("/user/transactions"); }}>
                  Transactions
                </MenuItem>
                <MenuItem icon={<Icon.Support size={16} />} onClick={() => { close(); router.push("/user/support"); }}>
                  Support
                </MenuItem>
              </div>
              <div className="border-t border-line-strong/10 pt-1">
                <MenuItem icon={<Icon.Logout size={16} />} danger onClick={() => { close(); handleLogout(); }}>
                  {signingOut ? "Signing out…" : "Sign out"}
                </MenuItem>
              </div>
            </>
          )}
        </Dropdown>
      </div>
    </header>
  );
}
