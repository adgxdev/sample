"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Drawer } from "@/components/ui/Drawer";
import {
  AdminSidebarNav,
  isActive,
  type AdminBadgeCounts,
} from "@/components/admin/AdminSidebarNav";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { ADMIN_NAV_FLAT } from "@/config/admin";
import { useAdmin } from "@/context/AdminContext";

/** Resolve the human page title for the current route (for the topbar + a11y). */
function usePageTitle(pathname: string): string {
  const match = [...ADMIN_NAV_FLAT]
    .filter((i) => isActive(pathname, i.href, i.exact))
    .sort((a, b) => b.href.length - a.href.length)[0];
  if (match) return match.label;
  if (pathname.startsWith("/admin/users/")) return "User";
  return "Control center";
}

/**
 * The operations shell (PRD §40, §86): a fixed desktop sidebar, a slide-over
 * drawer on mobile, and a sticky topbar. Live pending-queue counts are derived
 * from the admin store and shown as badges in the nav.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { metrics } = useAdmin();
  const title = usePageTitle(pathname);

  const badges: AdminBadgeCounts = {
    withdrawals: metrics.pendingWithdrawalCount,
    deposits: metrics.pendingDepositCount,
    support: metrics.openTicketCount,
  };

  return (
    <div className="min-h-dvh bg-canvas">
      {/* Desktop sidebar rail */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line-strong/10 bg-surface lg:block">
        <AdminSidebarNav badges={badges} />
      </aside>

      {/* Mobile drawer */}
      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} side="left" label="Admin navigation" className="w-72">
        <AdminSidebarNav badges={badges} onNavigate={() => setMenuOpen(false)} />
      </Drawer>

      <div className="lg:pl-64">
        <AdminTopbar title={title} onOpenMenu={() => setMenuOpen(true)} />
        <main id="main" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
