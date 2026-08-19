import type { ReactNode } from "react";
import Link from "next/link";
import { AuthAside } from "@/components/auth/AuthAside";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Icon } from "@/components/icons/Icon";

/**
 * Auth route-group layout: a two-column split. The left column hosts the form
 * (scrollable, centered); the right is a decorative brand panel on large
 * screens. Deliberately free of the marketing navbar/footer so the flow stays
 * focused.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      {/* Form column */}
      <div className="relative flex flex-col">
        <div className="flex items-center justify-between px-6 py-5 sm:px-10">
          <Link
            href="/"
            className="focus-ring inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            <Icon.ChevronRight size={15} className="rotate-180" />
            Back to site
          </Link>
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-8 sm:px-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>

      {/* Brand panel */}
      <AuthAside />
    </div>
  );
}
