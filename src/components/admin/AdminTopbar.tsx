"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Dropdown, MenuItem } from "@/components/ui/Dropdown";
import { Avatar } from "@/components/dashboard/Avatar";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/cn";

/**
 * Admin top bar (PRD §40). Holds the mobile menu trigger, the page title, a
 * theme toggle, and the operator account menu with sign-out. Sticky so controls
 * stay reachable while scrolling long operations tables.
 */
export function AdminTopbar({ title, onOpenMenu }: { title: string; onOpenMenu: () => void }) {
  const router = useRouter();
  const { admin, logout } = useAdminAuth();
  const { info } = useToast();
  const [signingOut, setSigningOut] = useState(false);

  const [firstName, ...rest] = (admin?.name ?? "Operator").split(" ");
  const lastName = rest.join(" ");

  function handleLogout() {
    setSigningOut(true);
    info("Signed out", "You've left the operations console.");
    logout();
    router.push("/admin/login");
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

        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <h1 className="min-w-0 truncate font-display text-lg font-semibold text-ink">{title}</h1>
          <span className="hidden shrink-0 items-center gap-1 rounded-full border border-line-strong/12 bg-elevated/60 px-2 py-0.5 text-[11px] font-medium text-muted sm:inline-flex">
            <Icon.ShieldLock size={12} className="text-brand-soft" />
            Operations
          </span>
        </div>

        <ThemeToggle />

        <Dropdown
          align="right"
          trigger={({ toggle, open }) => (
            <button
              onClick={toggle}
              className={cn(
                "focus-ring flex items-center gap-2 rounded-xl p-1 pr-2 transition-colors hover:bg-elevated",
                open && "bg-elevated",
              )}
              aria-label="Operator menu"
            >
              <Avatar firstName={firstName} lastName={lastName} />
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-medium leading-tight text-ink">{admin?.name ?? "Operator"}</span>
                <span className="block text-xs leading-tight text-faint">{admin?.role ?? "Admin"}</span>
              </span>
              <Icon.ChevronDown size={16} className="hidden text-faint sm:block" />
            </button>
          )}
        >
          {(close) => (
            <>
              <div className="border-b border-line-strong/10 px-2.5 py-2">
                <p className="truncate text-sm font-medium text-ink">{admin?.name ?? "Operator"}</p>
                <p className="truncate text-xs text-faint">{admin?.email ?? ""}</p>
              </div>
              <div className="py-1">
                <MenuItem icon={<Icon.Globe size={16} />} onClick={() => { close(); router.push("/user/dashboard"); }}>
                  Customer app
                </MenuItem>
                <MenuItem icon={<Icon.Shield size={16} />} onClick={() => { close(); router.push("/admin/settings"); }}>
                  Settings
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
