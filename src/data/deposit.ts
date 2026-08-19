import type { DepositMethod } from "@/types";

/**
 * Deposit methods (PRD §21–§23). In production these come from a payments/
 * wallet service and addresses are generated per-user, per-deposit. The
 * addresses below are DEMO placeholders — clearly not for real funds — used so
 * the QR/copy flow is fully functional in the prototype.
 */
export const DEPOSIT_METHODS: DepositMethod[] = [
  {
    id: "btc",
    kind: "crypto",
    asset: "BTC",
    label: "Bitcoin",
    network: "Bitcoin",
    minimumUsd: 20,
    feeLabel: "Network fee only",
    address: "bc1qmeridiandemo0nly7x8k3p9q2wq0d5r4t6y8u1z3",
  },
  {
    id: "eth",
    kind: "crypto",
    asset: "ETH",
    label: "Ethereum",
    network: "ERC-20",
    minimumUsd: 20,
    feeLabel: "Network (gas) fee only",
    address: "0xMerr1d1anDem0000Only00Ab12Cd34Ef56789012",
  },
  {
    id: "usdt-trc20",
    kind: "crypto",
    asset: "USDT",
    label: "Tether",
    network: "TRC-20",
    minimumUsd: 10,
    feeLabel: "Network fee only",
    address: "TMeridianDemoOnly7Xk3P9q2Wq0D5r4T6y8U1",
  },
  {
    id: "usdc-erc20",
    kind: "crypto",
    asset: "USDC",
    label: "USD Coin",
    network: "ERC-20",
    minimumUsd: 10,
    feeLabel: "Network (gas) fee only",
    address: "0xMerr1d1anUSDCDem00Only00Ab12Cd34Ef567890",
  },
  {
    id: "sol",
    kind: "crypto",
    asset: "SOL",
    label: "Solana",
    network: "Solana",
    minimumUsd: 10,
    feeLabel: "Network fee only",
    address: "Merid1anDem0Only5o1anaAddr3ss8Xk3P9q2Wq0D5",
  },
];

export function getDepositMethod(id: string): DepositMethod | undefined {
  return DEPOSIT_METHODS.find((m) => m.id === id);
}

/**
 * Withdrawal fee model (PRD §24). A flat network fee plus a small percentage,
 * mirrored from a config a real backend would own. Fees are shown to the user
 * before they confirm — never hidden.
 */
export const WITHDRAWAL_CONFIG = {
  /** Percentage fee on the withdrawn amount. */
  percentageFee: 0.01,
  /** Flat processing fee in USD. */
  flatFeeUsd: 1.5,
  minimumUsd: 25,
  /** Simulated review window shown to the user. */
  reviewWindow: "up to 24 hours",
} as const;
