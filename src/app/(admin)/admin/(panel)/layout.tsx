import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminShell } from "@/components/admin/AdminShell";

/**
 * Guarded shell layout for every operations page. `AdminGuard` gates access to
 * the separate operator session; `AdminShell` provides the sidebar + topbar
 * frame with live pending-queue badges. The `(panel)` group lets the sibling
 * `login` route stay outside this guard while sharing the `/admin` path prefix.
 */
export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <AdminShell>{children}</AdminShell>
    </AdminGuard>
  );
}
