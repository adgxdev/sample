"use client";

import type { ReactNode } from "react";
import { AdminAuthProvider } from "@/context/AdminAuthContext";
import { AdminProvider } from "@/context/AdminContext";

/**
 * Admin-only providers, layered on top of the app-wide providers (Theme, Toast,
 * Auth, Account) already supplied by the root layout. The admin session and data
 * store are intentionally SEPARATE from the customer ones: AdminProvider reads
 * AdminAuthContext to stamp the acting operator on every audited action, so
 * AdminAuthProvider must sit outside it.
 */
export function AdminProviders({ children }: { children: ReactNode }) {
  return (
    <AdminAuthProvider>
      <AdminProvider>{children}</AdminProvider>
    </AdminAuthProvider>
  );
}
