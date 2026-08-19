import type { Metadata } from "next";
import { AdminProviders } from "@/components/admin/AdminProviders";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s · Meridian Admin",
  },
  robots: { index: false, follow: false },
};

/**
 * Route-group layout for the admin control center. Supplies the admin-only
 * providers (separate operator session + operations data store) on top of the
 * app-wide providers from the root layout. The `(admin)` group keeps these
 * routes out of the marketing and customer chrome entirely.
 */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <AdminProviders>{children}</AdminProviders>;
}
