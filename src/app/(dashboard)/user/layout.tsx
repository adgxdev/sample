import type { Metadata } from "next";
import { AuthGuard } from "@/components/dashboard/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: {
    // The topbar shows the friendly per-page title; browser tab uses this template.
    default: "Dashboard",
    template: "%s · Meridian",
  },
  robots: { index: false, follow: false },
};

/**
 * Layout for the authenticated app. The route group `(dashboard)` keeps these
 * pages out of the marketing chrome. `AuthGuard` gates access; `DashboardShell`
 * provides the sidebar + topbar frame.
 */
export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <DashboardShell>{children}</DashboardShell>
    </AuthGuard>
  );
}
