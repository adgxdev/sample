/**
 * Central site configuration. Brand copy lives here so the marketing chrome,
 * SEO metadata, and legal pages stay consistent. Per the PRD we invent no
 * licenses, AUM, user counts, awards, or regulator names — anything that would
 * be a factual claim about a real company is deliberately absent or framed as
 * illustrative/product-capability language.
 */

export const SITE = {
  name: "Meridian",
  title: "Meridian — Invest smarter. Build for the future.",
  description:
    "Meridian is a modern investment platform for digital assets and diversified plans. Fund in crypto, exchange instantly, and track a portfolio built on transparent, ledger-based accounting.",
  tagline: "Invest smarter. Build for the future.",
  url: "https://meridian.example",
  email: "support@meridian.example",
  // A neutral, plausible operating locale — not tied to any real registered entity.
  locale: "Global",
} as const;

/** Primary marketing navigation. */
export const MARKETING_NAV = [
  { label: "Platform", href: "/#platform" },
  { label: "Plans", href: "/plans" },
  { label: "Markets", href: "/markets" },
  { label: "Security", href: "/security" },
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
] as const;

/** Footer link groups. */
export const FOOTER_NAV: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Investment plans", href: "/plans" },
      { label: "Markets", href: "/markets" },
      { label: "Exchange", href: "/investment#exchange" },
      { label: "How it works", href: "/investment" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Security", href: "/security" },
      { label: "Contact", href: "/contact" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Risk Disclosure", href: "/risk-disclosure" },
    ],
  },
];
