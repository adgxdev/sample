import type { IconName } from "@/components/icons/Icon";

/**
 * Authenticated app navigation (PRD §40, §60). Grouped so the sidebar reads as
 * Overview → Invest → Wallet → Account rather than a flat list.
 */
export interface DashboardNavItem {
  label: string;
  href: string;
  icon: IconName;
  /** Match nested routes (e.g. /user/plans/[id]) as active too. */
  exact?: boolean;
}

export interface DashboardNavGroup {
  title: string;
  items: DashboardNavItem[];
}

export const DASHBOARD_NAV: DashboardNavGroup[] = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", href: "/user/dashboard", icon: "Dashboard", exact: true }],
  },
  {
    title: "Invest",
    items: [
      { label: "Plans", href: "/user/plans", icon: "Plans" },
      { label: "Investments", href: "/user/investments", icon: "Layers" },
    ],
  },
  {
    title: "Wallet",
    items: [
      { label: "Deposit", href: "/user/deposit", icon: "Deposit" },
      { label: "Withdraw", href: "/user/withdraw", icon: "Withdraw" },
      { label: "Exchange", href: "/user/exchange", icon: "Exchange" },
      { label: "Transactions", href: "/user/transactions", icon: "Transactions" },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Profile & Security", href: "/user/profile", icon: "User" },
      { label: "Support", href: "/user/support", icon: "Support" },
    ],
  },
];

/** Flat list for lookups (breadcrumbs, active-title resolution). */
export const DASHBOARD_NAV_FLAT: DashboardNavItem[] = DASHBOARD_NAV.flatMap((g) => g.items);

/** Quick-action shortcuts surfaced on the dashboard + wallet screens. */
export const QUICK_ACTIONS: { label: string; href: string; icon: IconName; tone: "brand" | "gain" | "info" | "pending" }[] = [
  { label: "Deposit", href: "/user/deposit", icon: "Deposit", tone: "gain" },
  { label: "Invest", href: "/user/plans", icon: "Plans", tone: "brand" },
  { label: "Exchange", href: "/user/exchange", icon: "Exchange", tone: "info" },
  { label: "Withdraw", href: "/user/withdraw", icon: "Withdraw", tone: "pending" },
];
