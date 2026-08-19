/** Shared FAQ content (used by the landing preview and the full /faq page). */

export interface FaqItem {
  q: string;
  a: string;
  category: "Getting started" | "Investing" | "Deposits & withdrawals" | "Security" | "Fees";
}

export const FAQS: FaqItem[] = [
  {
    category: "Getting started",
    q: "What is Meridian?",
    a: "Meridian is a modern investment platform for digital assets and diversified investment plans. You can fund your account in crypto, exchange between assets, invest in curated plans, and track your portfolio — all in one transparent workspace.",
  },
  {
    category: "Getting started",
    q: "How do I open an account?",
    a: "Create an account with your email, verify it, and complete a short profile. Once verified you can deposit funds and start exploring plans. The demo build lets you sign in instantly with the provided demo credentials.",
  },
  {
    category: "Investing",
    q: "Are the returns guaranteed?",
    a: "No. All projected rates and figures shown are illustrative and are not guarantees of future performance. Investing involves risk, including the possible loss of principal. Please review our Risk Disclosure before investing.",
  },
  {
    category: "Investing",
    q: "How are my balances calculated?",
    a: "Every balance is derived from an immutable ledger of entries rather than a single stored number. When you deposit, invest, earn a return, or withdraw, entries are recorded and your balance is reconciled from them — so what you see always ties back to a verifiable record.",
  },
  {
    category: "Investing",
    q: "What happens when a plan matures?",
    a: "At maturity your principal is returned to your available balance and any projected return is credited as a separate ledger entry. You can then withdraw or reinvest. Early withdrawal terms vary per plan and are shown before you commit.",
  },
  {
    category: "Deposits & withdrawals",
    q: "Which assets can I deposit?",
    a: "Meridian supports major crypto assets including BTC, ETH, USDT, USDC, SOL, XRP, BNB, TRX, and LTC across their respective networks. Always send an asset only on its correct network to avoid loss of funds.",
  },
  {
    category: "Deposits & withdrawals",
    q: "How long do deposits take?",
    a: "Deposits are credited after the required number of network confirmations for that asset. You'll see the pending state and progress in your transactions until it's confirmed.",
  },
  {
    category: "Security",
    q: "How is my account protected?",
    a: "You can enable two-factor authentication for sign-in and sensitive actions. Withdrawal addresses are format-validated per network, and fee previews plus confirmations help prevent costly mistakes.",
  },
  {
    category: "Fees",
    q: "What fees does Meridian charge?",
    a: "Each investment plan lists its fee rate before you invest, and exchange quotes include a small transparent platform fee shown up front. Network (blockchain) fees for withdrawals are displayed in the withdrawal preview.",
  },
];
