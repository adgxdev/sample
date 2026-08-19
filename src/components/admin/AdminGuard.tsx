"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { Logo } from "@/components/Logo";

/**
 * Client-side route guard for the admin control center (PRD §40, §86).
 *
 * Mirrors the customer AuthGuard but checks the SEPARATE admin session. While
 * the session resolves we show a branded splash; unauthenticated visitors are
 * bounced to /admin/login with a `from` param. This is a demo gate only —
 * production MUST enforce operator authorization on the server with real roles.
 */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, ready } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !isAuthenticated) {
      const from = encodeURIComponent(pathname || "/admin");
      router.replace(`/admin/login?from=${from}`);
    }
  }, [ready, isAuthenticated, pathname, router]);

  if (!ready || !isAuthenticated) {
    return (
      <div className="grid min-h-dvh place-items-center bg-canvas">
        <div className="flex flex-col items-center gap-4">
          <Logo href={null} animated />
          <div className="flex items-center gap-2 text-sm text-muted">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
            {ready ? "Redirecting to operator sign in…" : "Verifying operator access…"}
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
