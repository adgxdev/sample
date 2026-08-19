"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Drawer } from "@/components/ui/Drawer";
import { SidebarNav, isActive } from "@/components/dashboard/SidebarNav";
import { Topbar } from "@/components/dashboard/Topbar";
import { DASHBOARD_NAV_FLAT } from "@/config/dashboard";

/** Resolve the human page title for the current route (for the topbar + a11y). */
function usePageTitle(pathname: string): string {
  // Longest-prefix match so /user/plans/[id] still resolves to "Plans".
  const match = [...DASHBOARD_NAV_FLAT]
    .filter((i) => isActive(pathname, i.href, i.exact))
    .sort((a, b) => b.href.length - a.href.length)[0];
  if (match) return match.label;
  if (pathname.startsWith("/user/notifications")) return "Notifications";
  return "Dashboard";
}

/**
 * The authenticated app shell (PRD §40): a fixed desktop sidebar, a slide-over
 * drawer on mobile, and a sticky topbar. Content scrolls in the main region.
 */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const title = usePageTitle(pathname);

  return (
    <div className="min-h-dvh bg-canvas">
      {/* Desktop sidebar rail */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line-strong/10 bg-surface lg:block">
        <SidebarNav />
      </aside>

      {/* Mobile drawer */}
      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} side="left" label="Navigation" className="w-72">
        <SidebarNav onNavigate={() => setMenuOpen(false)} />
      </Drawer>

      <div className="lg:pl-64">
        <Topbar title={title} onOpenMenu={() => setMenuOpen(true)} />
        <main id="main" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
