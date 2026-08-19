import Link from "next/link";
import { Logo } from "@/components/Logo";
import { SITE, FOOTER_NAV } from "@/config/site";

/** Global marketing footer. Includes the required risk/illustrative disclaimer. */
export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative border-t border-line-strong/10 bg-surface/40">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="max-w-sm">
            <Logo href={null} />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              A modern investment platform for digital assets and diversified plans — built on
              transparent, ledger-based accounting.
            </p>
            <a
              href={`mailto:${SITE.email}`}
              className="focus-ring mt-4 inline-block rounded text-sm font-medium text-brand-soft hover:text-brand"
            >
              {SITE.email}
            </a>
          </div>

          {FOOTER_NAV.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{group.title}</h3>
              <ul className="mt-4 space-y-3">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="focus-ring rounded text-sm text-muted transition-colors hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-line-strong/10 bg-canvas/40 p-5">
          <p className="text-xs leading-relaxed text-faint">
            <strong className="font-semibold text-muted">Risk disclosure.</strong> Investing involves
            risk, including the possible loss of principal. Projected rates and figures shown across
            this platform are illustrative, are not guarantees of future performance, and may change.
            Nothing here is financial, legal, or tax advice. Digital assets are volatile and may not be
            suitable for every investor. Review our{" "}
            <Link href="/risk-disclosure" className="text-brand-soft underline-offset-2 hover:underline">
              Risk Disclosure
            </Link>{" "}
            before investing.
          </p>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-line-strong/10 pt-8 text-sm text-faint sm:flex-row">
          <p>
            © {year} {SITE.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/terms" className="focus-ring rounded hover:text-ink">
              Terms
            </Link>
            <Link href="/privacy" className="focus-ring rounded hover:text-ink">
              Privacy
            </Link>
            <Link href="/risk-disclosure" className="focus-ring rounded hover:text-ink">
              Risk
            </Link>
            <Link href="/admin/login" className="focus-ring rounded hover:text-ink" prefetch={false}>
              Staff
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
