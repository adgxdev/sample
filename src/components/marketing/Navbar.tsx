"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { Logo } from "@/components/Logo";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Icon } from "@/components/icons/Icon";
import { MARKETING_NAV } from "@/config/site";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/cn";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const { user } = useAuth();

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 12));

  // Close the mobile drawer whenever the route changes.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-300",
          scrolled ? "border-b border-line-strong/10 bg-canvas/80 backdrop-blur-xl" : "border-b border-transparent",
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Logo animated />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {MARKETING_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="focus-ring rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <ButtonLink href="/user/dashboard" size="sm" className="hidden sm:inline-flex">
                Dashboard
                <Icon.ArrowRight size={16} />
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
                  Sign in
                </ButtonLink>
                <ButtonLink href="/register" size="sm" className="hidden sm:inline-flex">
                  Get started
                </ButtonLink>
              </>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
            >
              <Icon.Menu size={22} />
            </Button>
          </div>
        </div>
      </header>

      <Drawer open={open} onClose={() => setOpen(false)} label="Menu">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line-strong/10 px-5 py-4">
            <Logo href={null} />
            <button
              onClick={() => setOpen(false)}
              className="focus-ring rounded-lg p-1.5 text-muted hover:bg-elevated hover:text-ink"
              aria-label="Close menu"
            >
              <Icon.Close size={22} />
            </button>
          </div>
          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4" aria-label="Mobile">
            {MARKETING_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="focus-ring rounded-xl px-3 py-3 text-base font-medium text-ink transition-colors hover:bg-elevated"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="space-y-2 border-t border-line-strong/10 p-4">
            {user ? (
              <ButtonLink href="/user/dashboard" fullWidth>
                Go to dashboard
                <Icon.ArrowRight size={16} />
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/register" fullWidth>
                  Get started
                </ButtonLink>
                <ButtonLink href="/login" variant="secondary" fullWidth>
                  Sign in
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </Drawer>
    </>
  );
}
