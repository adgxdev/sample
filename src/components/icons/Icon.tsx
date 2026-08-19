import type { SVGProps } from "react";

/**
 * Meridian icon set — a small, consistent line-icon family (1.75 stroke,
 * round caps) so the whole product shares one drawing style. Custom SVGs keep
 * the bundle light (PRD §71) and the look distinct from stock icon packs.
 */

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 20, children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const Icon = {
  Dashboard: (p: IconProps) => (
    <Base {...p}>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </Base>
  ),
  Exchange: (p: IconProps) => (
    <Base {...p}>
      <path d="M4 8h13l-3-3" />
      <path d="M20 16H7l3 3" />
    </Base>
  ),
  Plans: (p: IconProps) => (
    <Base {...p}>
      <path d="M4 19V9l8-5 8 5v10" />
      <path d="M4 19h16" />
      <path d="M9 19v-5h6v5" />
    </Base>
  ),
  Deposit: (p: IconProps) => (
    <Base {...p}>
      <path d="M12 3v11" />
      <path d="m8 10 4 4 4-4" />
      <path d="M5 21h14" />
    </Base>
  ),
  Withdraw: (p: IconProps) => (
    <Base {...p}>
      <path d="M12 14V3" />
      <path d="m8 7 4-4 4 4" />
      <path d="M5 21h14" />
    </Base>
  ),
  Transactions: (p: IconProps) => (
    <Base {...p}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h10" />
    </Base>
  ),
  Bell: (p: IconProps) => (
    <Base {...p}>
      <path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6" />
      <path d="M10.5 20a1.8 1.8 0 0 0 3 0" />
    </Base>
  ),
  User: (p: IconProps) => (
    <Base {...p}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20a8 8 0 0 1 16 0" />
    </Base>
  ),
  Support: (p: IconProps) => (
    <Base {...p}>
      <path d="M12 21a9 9 0 1 0-9-9v5a2 2 0 0 0 2 2h1v-5H4" />
      <path d="M20 12v2a2 2 0 0 1-2 2h-3" />
    </Base>
  ),
  Logout: (p: IconProps) => (
    <Base {...p}>
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
      <path d="M10 17 5 12l5-5" />
      <path d="M5 12h11" />
    </Base>
  ),
  Shield: (p: IconProps) => (
    <Base {...p}>
      <path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </Base>
  ),
  ShieldLock: (p: IconProps) => (
    <Base {...p}>
      <path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6l-7-3Z" />
      <rect x="9.5" y="11" width="5" height="4" rx="1" />
      <path d="M10.5 11v-1a1.5 1.5 0 0 1 3 0v1" />
    </Base>
  ),
  Chart: (p: IconProps) => (
    <Base {...p}>
      <path d="M4 19V5" />
      <path d="M4 19h16" />
      <path d="m7 15 3-4 3 2 4-6" />
    </Base>
  ),
  Wallet: (p: IconProps) => (
    <Base {...p}>
      <path d="M3 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
      <path d="M16 12h4" />
      <circle cx="16" cy="12" r="0.6" fill="currentColor" />
    </Base>
  ),
  Coins: (p: IconProps) => (
    <Base {...p}>
      <ellipse cx="9" cy="7" rx="5" ry="2.5" />
      <path d="M4 7v5c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5V7" />
      <path d="M10 14.5V17c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5v-5c0-1.2-1.6-2.2-3.8-2.4" />
    </Base>
  ),
  Globe: (p: IconProps) => (
    <Base {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z" />
    </Base>
  ),
  Sparkles: (p: IconProps) => (
    <Base {...p}>
      <path d="M12 4v5m0 6v5m-8-8h5m6 0h5" />
      <path d="m6.5 6.5 2.5 2.5m6 6 2.5 2.5m0-11-2.5 2.5m-6 6L6.5 17.5" />
    </Base>
  ),
  ArrowUpRight: (p: IconProps) => (
    <Base {...p}>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </Base>
  ),
  ArrowRight: (p: IconProps) => (
    <Base {...p}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </Base>
  ),
  Check: (p: IconProps) => (
    <Base {...p}>
      <path d="m5 12 4.5 4.5L19 6" />
    </Base>
  ),
  CheckCircle: (p: IconProps) => (
    <Base {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </Base>
  ),
  Clock: (p: IconProps) => (
    <Base {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </Base>
  ),
  Copy: (p: IconProps) => (
    <Base {...p}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h8" />
    </Base>
  ),
  Menu: (p: IconProps) => (
    <Base {...p}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Base>
  ),
  Close: (p: IconProps) => (
    <Base {...p}>
      <path d="M18 6 6 18M6 6l12 12" />
    </Base>
  ),
  ChevronDown: (p: IconProps) => (
    <Base {...p}>
      <path d="m6 9 6 6 6-6" />
    </Base>
  ),
  ChevronRight: (p: IconProps) => (
    <Base {...p}>
      <path d="m9 6 6 6-6 6" />
    </Base>
  ),
  Search: (p: IconProps) => (
    <Base {...p}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </Base>
  ),
  Sun: (p: IconProps) => (
    <Base {...p}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </Base>
  ),
  Moon: (p: IconProps) => (
    <Base {...p}>
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
    </Base>
  ),
  Info: (p: IconProps) => (
    <Base {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <circle cx="12" cy="8" r="0.6" fill="currentColor" />
    </Base>
  ),
  Alert: (p: IconProps) => (
    <Base {...p}>
      <path d="M12 3 2 20h20L12 3Z" />
      <path d="M12 10v4" />
      <circle cx="12" cy="17" r="0.6" fill="currentColor" />
    </Base>
  ),
  Lock: (p: IconProps) => (
    <Base {...p}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Base>
  ),
  Mail: (p: IconProps) => (
    <Base {...p}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </Base>
  ),
  Layers: (p: IconProps) => (
    <Base {...p}>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 13 9 5 9-5" />
    </Base>
  ),
  Scale: (p: IconProps) => (
    <Base {...p}>
      <path d="M12 3v18" />
      <path d="M7 21h10" />
      <path d="M5 7h14" />
      <path d="M5 7 3 12h4L5 7Zm14 0-2 5h4l-2-5Z" />
    </Base>
  ),
  Building: (p: IconProps) => (
    <Base {...p}>
      <rect x="5" y="3" width="14" height="18" rx="1.5" />
      <path d="M9 7h2m2 0h2M9 11h2m2 0h2M9 15h2m2 0h2" />
    </Base>
  ),
  Repeat: (p: IconProps) => (
    <Base {...p}>
      <path d="m17 3 3 3-3 3" />
      <path d="M20 6H8a4 4 0 0 0-4 4" />
      <path d="m7 21-3-3 3-3" />
      <path d="M4 18h12a4 4 0 0 0 4-4" />
    </Base>
  ),
  QR: (p: IconProps) => (
    <Base {...p}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3m4 0v4m-7 0h3" />
    </Base>
  ),
};

export type IconName = keyof typeof Icon;
