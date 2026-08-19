import type { ReactNode } from "react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { MarketingBackdrop } from "@/components/marketing/MarketingBackdrop";

/**
 * Shared chrome for the public marketing + legal pages. The dashboard lives in
 * its own route group with a different shell, so this layout only wraps the
 * outward-facing site.
 *
 * `relative` on the root anchors the shared MarketingBackdrop (aurora + mesh) to
 * the top of the page, so every page inherits one seamless gradient instead of
 * each hero painting its own clipped version. No `overflow-hidden` here — it
 * would break the sticky/fixed navbar.
 */
export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <MarketingBackdrop />
      <Navbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
