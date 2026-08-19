# Meridian

**Invest smarter. Build for the future.**

Meridian is a premium investment & digital-asset platform — a full, production-shaped web app built with the Next.js App Router. It covers the complete journey: a marketing site, authentication, and a ledger-backed user dashboard for funding, investing, exchanging, and tracking a portfolio. Balances are never stored as loose numbers; every figure is **derived from an immutable double-entry ledger**, and every projected return is labelled illustrative rather than guaranteed.

> This is a self-contained demo. It ships with realistic seeded data and runs fully offline. It invents no licenses, assets under management, user counts, testimonials, partnerships, regulators, or awards — anything that would be a factual claim about a real company is deliberately absent or framed as illustrative.

---

## Highlights

- **Full journey** — 12 marketing/legal pages, 3 auth screens, and an 11-page authenticated dashboard.
- **Ledger-based accounting** — wallet balances, portfolio value, and metrics are computed from ledger entries via a service layer, so numbers always reconcile. Pending items are held, not double-counted.
- **Live market data with graceful fallback** — crypto prices stream from the CoinGecko public API through a cached backend route, with an offline demo dataset when the network is unavailable or live data is disabled.
- **Modern, animated UI** — Framer Motion transitions, animated SVGs, scroll-reveal, and an animated portfolio chart. All motion respects `prefers-reduced-motion`.
- **Accessible by default** — semantic landmarks, focus-visible rings, labelled fields, keyboard-navigable menus/modals, and loading / empty / error states throughout (targeting WCAG 2.2 AA).
- **Typed end-to-end** — TypeScript strict mode; clean `tsc`, clean `next lint`, and passing unit tests.

---

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 14.2.5 (App Router) |
| UI runtime | React 18.3.1 |
| Language | TypeScript 5.5 (strict) |
| Styling | Tailwind CSS 3.4 with CSS-variable design tokens |
| Animation | Framer Motion 11 |
| Market data | CoinGecko public API (free tier, no key) |

No database or external services are required to run the demo.

---

## Quick start

**Prerequisites:** Node.js **18.18+** (works on Node 20 and 22) and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Then open **http://localhost:3000**.

To build and run a production bundle:

```bash
npm run build
npm run start
```

### Demo credentials

The login screen has a one-click "Use demo credentials" button, or sign in manually with:

```
Email:    demo@meridian.finance
Password: Meridian!2026
```

Any well-formed input also works in this demo — the credentials above just give a known-good starting point with seeded history. Registration and password-reset flows are also fully interactive.

### Admin / operations console

Meridian ships with a separate staff console for running the platform: process withdrawals, verify deposits, answer support tickets, manage customers (KYC verification, suspend/reactivate, balance adjustments), and review the platform-wide ledger, investments, and transactions.

Open **http://localhost:3000/admin/login** (there is also a discreet **Staff** link in the site footer) and sign in with:

```
Email:    admin@meridian.finance
Password: Meridian!Admin2026
```

Unlike the customer login, the admin gate requires these **exact** seeded credentials. The admin app runs on its own session (`meridian.admin.session`), independent of the customer session, and every money-moving action posts through the **same immutable ledger** the customer app derives balances from — so approving a withdrawal, verifying a deposit, or adjusting a balance keeps every figure reconcilable, notifies the affected customer, and records an audit entry.

> **Security note.** This is a client-side demonstration gate with **no server enforcement**. In production, operator authorization must be enforced server-side with real roles, multi-factor authentication, and durable audit logging.

---

## Environment variables

Everything runs out of the box with no configuration. The optional variables (see `.env.example`) only affect live market data:

```bash
# CoinGecko public API base (no key required for the free tier)
NEXT_PUBLIC_COINGECKO_BASE=https://api.coingecko.com/api/v3

# Set to "false" to force offline demo prices and skip all network calls
NEXT_PUBLIC_ENABLE_LIVE_MARKET=true
```

Copy `.env.example` to `.env.local` if you want to change these:

```bash
cp .env.example .env.local
```

---

## Verification

This project is checked with three commands. All pass clean:

```bash
npm run typecheck   # tsc --noEmit — strict, no errors
npm run lint        # next lint — no ESLint warnings or errors
node --experimental-strip-types --test src/lib/__tests__/qr.test.ts   # 9/9 passing
```

The unit tests cover the dependency-free QR code encoder used for deposit addresses (round-trip encoding, versioning, and finder-pattern placement).

---

## Project structure

```
src/
├── app/
│   ├── (marketing)/        # Public site: home, plans, markets, about, security,
│   │                       #   investment, contact, faq, terms, privacy, risk-disclosure
│   ├── (auth)/             # login, register, forgot-password
│   ├── (dashboard)/user/   # Authenticated app (behind an AuthGuard, noindex):
│   │                       #   dashboard, plans, plans/[id], investments, deposit,
│   │                       #   withdraw, exchange, transactions, notifications,
│   │                       #   profile, support
│   ├── (admin)/            # Staff operations console (separate session, noindex):
│   │                       #   login + guarded control center, withdrawals, deposits,
│   │                       #   transactions, users, users/[id], support, investments,
│   │                       #   settings
│   └── api/                # Route handlers: dashboard, market, plans, plans/[id],
│                           #   exchange/quote
├── components/             # ui/ (design system), dashboard/, marketing/, auth/,
│                           #   charts/, icons/ (custom SVG icon set)
├── context/                # Theme, Toast, Auth, Account (React context providers)
├── services/               # Ledger-derived account state, metrics, market rates
├── lib/                    # Formatting, returns math, quotes, ledger, QR, helpers
├── data/                   # Seeded demo data (user, plans, deposit methods)
├── config/                 # Site + dashboard navigation config
├── hooks/                  # Custom hooks (e.g. reduced-motion)
└── types/                  # Shared domain types
```

Provider order (wrapping the whole tree): **Theme → Toast → Auth → Account.**

---

## How it works

**Ledger-based balances.** State is an append-only set of ledger entries. Services (`src/services/account.ts`) derive wallet balances, portfolio value, reserved amounts, and dashboard metrics from those entries. A client-side `AccountContext` mirrors the same logic so the UI updates optimistically while staying reconcilable. Only completed transactions post to the ledger; pending ones are shown as holds.

**Projected, never guaranteed.** Investment plans quote a projected per-period rate. The returns engine (`src/lib/returns.ts`) computes illustrative projections and validates investment amounts against available balance and plan limits. All returns are framed as projections with a link to the risk disclosure.

**Market data.** The `/api/market` route fetches and caches CoinGecko prices server-side, so the client never hammers the upstream API. If the network is blocked or `NEXT_PUBLIC_ENABLE_LIVE_MARKET=false`, a realistic offline dataset is used and clearly treated as demo data. Forex/commodity figures are demo values by design.

**Security headers.** `next.config.mjs` sets baseline headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`). Tighten the CSP before any real deployment.

---

## Accessibility & motion

- Every interactive element has a visible focus ring and an accessible name.
- Modals trap focus and close on `Escape`; menus are keyboard-navigable.
- Forms use real labels, `aria-describedby` hints, and inline error messaging.
- All animation is gated behind `prefers-reduced-motion` — users who opt out get a static, fully-functional experience.
- Loading, empty, and error states exist for every data-driven surface.

---

## Notes

- This is a front-end demo with an in-memory, seeded backend. There is no real persistence, real money, real KYC, or real custody. Do not use it to handle actual funds.
- Deposit addresses shown in the wallet are clearly-marked demo values.
- Before shipping anything production-facing, wire a real backend, real auth, real market/pricing sources, and a hardened Content-Security-Policy.

---

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server on port 3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint via `next lint` |
| `npm run typecheck` | `tsc --noEmit` (strict) |
