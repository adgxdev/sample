import type { LegalSection } from "@/components/marketing/LegalDoc";

/**
 * Placeholder legal content for the demo build. This is NOT legal advice and
 * intentionally avoids inventing a real registered entity, license numbers,
 * regulators, or jurisdictions (PRD §38/§11). Real terms require review by
 * qualified counsel before production.
 */

export const LEGAL_UPDATED = "2026-08-01T00:00:00.000Z";

export const TERMS_SECTIONS: LegalSection[] = [
  {
    id: "acceptance",
    heading: "1. Acceptance of terms",
    body: [
      {
        kind: "p",
        text: "By creating an account or using the Meridian platform (the “Service”), you agree to these Terms of Service. If you do not agree, do not use the Service. These terms are a template for a demonstration product and do not constitute a binding agreement or legal advice.",
      },
    ],
  },
  {
    id: "eligibility",
    heading: "2. Eligibility",
    body: [
      {
        kind: "p",
        text: "You must be of legal age in your jurisdiction and legally permitted to use investment services where you live. You are responsible for ensuring your use of the Service complies with the laws that apply to you.",
      },
      {
        kind: "list",
        items: [
          "You provide accurate, current, and complete account information.",
          "You are responsible for maintaining the confidentiality of your credentials.",
          "You will not use the Service for unlawful activity.",
        ],
      },
    ],
  },
  {
    id: "accounts",
    heading: "3. Accounts and security",
    body: [
      {
        kind: "p",
        text: "You are responsible for all activity under your account. Enable two-factor authentication and notify support immediately if you suspect unauthorized access. We are not liable for losses arising from compromised credentials that were within your control.",
      },
    ],
  },
  {
    id: "investments",
    heading: "4. Investments and projected returns",
    body: [
      {
        kind: "p",
        text: "All investment plans display projected, illustrative figures. Projected returns are not promises, guarantees, or assurances of future performance. Actual outcomes may differ materially, and you may lose some or all of your invested capital.",
      },
      {
        kind: "p",
        text: "Each plan lists its own terms — duration, lock-in period, fees, and early-withdrawal conditions — which you accept when you commit funds to that plan.",
      },
    ],
  },
  {
    id: "deposits",
    heading: "5. Deposits, withdrawals, and exchange",
    body: [
      {
        kind: "p",
        text: "Crypto deposits are credited after the required network confirmations. You are solely responsible for sending assets on the correct network to the correct address; transactions on a blockchain are irreversible and cannot be recovered by us. Exchange quotes are time-limited and expire; the rate shown at execution applies.",
      },
    ],
  },
  {
    id: "fees",
    heading: "6. Fees",
    body: [
      {
        kind: "p",
        text: "Applicable platform fees are disclosed before you confirm an action. Network (blockchain) fees for withdrawals are shown in the withdrawal preview and are separate from platform fees.",
      },
    ],
  },
  {
    id: "prohibited",
    heading: "7. Prohibited conduct",
    body: [
      {
        kind: "list",
        items: [
          "Attempting to disrupt, reverse-engineer, or gain unauthorized access to the Service.",
          "Using the Service to launder funds or finance unlawful activity.",
          "Providing false identity information or impersonating another person.",
        ],
      },
    ],
  },
  {
    id: "disclaimers",
    heading: "8. Disclaimers and limitation of liability",
    body: [
      {
        kind: "p",
        text: "The Service is provided “as is” without warranties of any kind. To the maximum extent permitted by law, we are not liable for indirect, incidental, or consequential damages, or for investment losses arising from market movements.",
      },
    ],
  },
  {
    id: "changes",
    heading: "9. Changes to these terms",
    body: [
      {
        kind: "p",
        text: "We may update these terms from time to time. Material changes will be communicated in-app or by email. Continued use of the Service after changes take effect constitutes acceptance.",
      },
    ],
  },
  {
    id: "contact",
    heading: "10. Contact",
    body: [
      {
        kind: "p",
        text: "Questions about these terms can be directed to our support team through the Contact page.",
      },
    ],
  },
];

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: "overview",
    heading: "1. Overview",
    body: [
      {
        kind: "p",
        text: "This Privacy Policy explains, in general terms, what information a platform like Meridian would collect and how it would be used. It is placeholder language for a demonstration product and is not legal advice.",
      },
    ],
  },
  {
    id: "collect",
    heading: "2. Information we collect",
    body: [
      {
        kind: "list",
        items: [
          "Account information you provide, such as name, email, and contact details.",
          "Verification information required to meet applicable compliance obligations.",
          "Transaction and activity data generated as you use the Service.",
          "Technical data such as device, browser, and log information.",
        ],
      },
    ],
  },
  {
    id: "use",
    heading: "3. How we use information",
    body: [
      {
        kind: "list",
        items: [
          "To provide, maintain, and secure the Service.",
          "To process deposits, withdrawals, exchanges, and investments.",
          "To detect and prevent fraud and unauthorized access.",
          "To communicate important account and service notices.",
        ],
      },
    ],
  },
  {
    id: "sharing",
    heading: "4. Sharing",
    body: [
      {
        kind: "p",
        text: "We do not sell your personal information. Information may be shared with service providers who help operate the platform, or where required by law. Any such providers would be bound by appropriate confidentiality obligations.",
      },
    ],
  },
  {
    id: "security",
    heading: "5. Security",
    body: [
      {
        kind: "p",
        text: "We use technical and organizational measures to protect your information, including encryption in transit and optional two-factor authentication. No method of transmission or storage is completely secure, and we cannot guarantee absolute security.",
      },
    ],
  },
  {
    id: "rights",
    heading: "6. Your choices",
    body: [
      {
        kind: "p",
        text: "Depending on where you live, you may have rights to access, correct, or delete your personal information. You can manage core profile details from your account settings or contact support for assistance.",
      },
    ],
  },
  {
    id: "retention",
    heading: "7. Retention",
    body: [
      {
        kind: "p",
        text: "We retain information for as long as your account is active or as needed to provide the Service and meet legal obligations.",
      },
    ],
  },
  {
    id: "contact",
    heading: "8. Contact",
    body: [
      {
        kind: "p",
        text: "For privacy questions, reach our support team through the Contact page.",
      },
    ],
  },
];

export const RISK_SECTIONS: LegalSection[] = [
  {
    id: "capital-risk",
    heading: "1. Capital is at risk",
    body: [
      {
        kind: "p",
        text: "Investing involves risk, including the possible loss of the full amount you invest. You should never invest money you cannot afford to lose. Past performance — real or illustrative — is not indicative of future results.",
      },
    ],
  },
  {
    id: "projections",
    heading: "2. Projected returns are not guaranteed",
    body: [
      {
        kind: "p",
        text: "All rates and figures shown across the platform are projected and illustrative. They are not promises or guarantees of future performance. Actual returns may be higher or lower, and may be negative.",
      },
    ],
  },
  {
    id: "volatility",
    heading: "3. Market volatility",
    body: [
      {
        kind: "p",
        text: "Digital-asset prices can be highly volatile and may change significantly over short periods. The value of your portfolio can fall as well as rise.",
      },
    ],
  },
  {
    id: "crypto",
    heading: "4. Crypto-specific risks",
    body: [
      {
        kind: "list",
        items: [
          "Blockchain transactions are irreversible; sending to a wrong address or network can result in permanent loss.",
          "Network congestion can delay deposits and withdrawals.",
          "Regulatory changes may affect the availability or treatment of certain assets.",
        ],
      },
    ],
  },
  {
    id: "liquidity",
    heading: "5. Lock-in and liquidity",
    body: [
      {
        kind: "p",
        text: "Some plans lock your funds for a defined period. Early withdrawal, where permitted, may incur a penalty disclosed before you invest. Consider your liquidity needs before committing.",
      },
    ],
  },
  {
    id: "no-advice",
    heading: "6. No investment advice",
    body: [
      {
        kind: "p",
        text: "The platform provides tools and information, not personalized investment, legal, or tax advice. Consider seeking advice from a qualified professional before making investment decisions.",
      },
    ],
  },
];
