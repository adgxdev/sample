import type { IconName } from "@/components/icons/Icon";

/**
 * Admin control-center configuration (PRD §40, §60, §86 — operations tooling).
 *
 * The admin panel is a separate, gated surface from the customer dashboard. It
 * reads and mutates the SAME ledger-based data model, so every action an
 * operator takes (approving a withdrawal, verifying a deposit) posts through the
 * immutable ledger rather than editing a stored balance.
 */

export interface AdminNavItem {
  label: string;
  href: string;
  icon: IconName;
  exact?: boolean;
  /** Optional key into the live badge counts (pending queues) shown in the nav. */
  badge?: "withdrawals" | "deposits" | "support";
}

export interface AdminNavGroup {
  title: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    title: "Overview",
    items: [{ label: "Control center", href: "/admin", icon: "Dashboard", exact: true }],
  },
  {
    title: "Operations",
    items: [
      { label: "Withdrawals", href: "/admin/withdrawals", icon: "Withdraw", badge: "withdrawals" },
      { label: "Deposits", href: "/admin/deposits", icon: "Deposit", badge: "deposits" },
      { label: "Transactions", href: "/admin/transactions", icon: "Transactions" },
    ],
  },
  {
    title: "Customers",
    items: [
      { label: "Users", href: "/admin/users", icon: "User" },
      { label: "Support", href: "/admin/support", icon: "Support", badge: "support" },
      { label: "Investments", href: "/admin/investments", icon: "Layers" },
    ],
  },
  {
    title: "System",
    items: [{ label: "Settings", href: "/admin/settings", icon: "Shield" }],
  },
];

export const ADMIN_NAV_FLAT: AdminNavItem[] = ADMIN_NAV.flatMap((g) => g.items);

/**
 * Seeded demo operator credentials. Surfaced in the README so the admin surface
 * can be explored. This is a client-side demo gate — NOT real authentication.
 * Production must enforce admin authorization on the server with real roles.
 */
export const ADMIN_CREDENTIALS = {
  email: "admin@meridian.finance",
  password: "Meridian!Admin2026",
} as const;

export const ADMIN_IDENTITY = {
  id: "admin_ops_1",
  name: "Jordan Reyes",
  role: "Operations Admin",
  email: ADMIN_CREDENTIALS.email,
} as const;
