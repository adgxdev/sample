"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "@/components/Logo";

/**
 * Client-side route guard for the authenticated app (PRD §40).
 *
 * While the demo session is resolving we show a branded splash. Once resolved,
 * unauthenticated visitors are bounced to /login with a `from` param so they
 * return to where they were headed. This mirrors a real app's protected shell —
 * production would additionally enforce this on the server.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !isAuthenticated) {
      const from = encodeURIComponent(pathname || "/user/dashboard");
      router.replace(`/login?from=${from}`);
    }
  }, [ready, isAuthenticated, pathname, router]);

  if (!ready || !isAuthenticated) {
    return (
      <div className="grid min-h-dvh place-items-center bg-canvas">
        <div className="flex flex-col items-center gap-4">
          <Logo href={null} animated />
          <div className="flex items-center gap-2 text-sm text-muted">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
            {ready ? "Redirecting to sign in…" : "Loading your workspace…"}
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
