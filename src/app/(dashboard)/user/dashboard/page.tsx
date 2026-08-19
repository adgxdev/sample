"use client";

import { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAccount } from "@/context/AccountContext";
import { portfolioSeries } from "@/services/account";
import { StatCard } from "@/components/dashboard/StatCard";
import { PortfolioChart } from "@/components/dashboard/PortfolioChart";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { WalletBalances } from "@/components/dashboard/WalletBalances";
import { InvestmentRow } from "@/components/dashboard/InvestmentCard";
import { TransactionRow } from "@/components/dashboard/TransactionRow";
import { CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/icons/Icon";
import { formatUsd } from "@/lib/format";

export default function DashboardPage() {
  const { state, metrics, wallet, totalUsd } = useAccount();
  const series = useMemo(() => portfolioSeries(state, 365), [state]);

  const activeInvestments = state.investments.filter((i) => i.status === "Active");
  const recentTx = state.transactions.slice(0, 6);
  const { user } = state;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className="text-sm text-muted">{greeting},</p>
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{user.firstName} {user.lastName}</h2>
      </motion.div>

      {/* Quick actions */}
      <QuickActions />

      {/* Metric cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          index={0}
          label="Total portfolio"
          value={totalUsd}
          format={(n) => formatUsd(n)}
          icon="Chart"
          tone="brand"
          hint="Wallet + active investments"
        />
        <StatCard
          index={1}
          label="Wallet balance"
          value={metrics.walletBalanceUsd}
          format={(n) => formatUsd(n)}
          icon="Wallet"
          tone="info"
          hint="Available across assets"
        />
        <StatCard
          index={2}
          label="Active investments"
          value={metrics.activeInvestmentUsd}
          format={(n) => formatUsd(n)}
          icon="Plans"
          tone="pending"
          hint={metrics.currentPlan ? `In ${metrics.currentPlan}` : "No active plans"}
        />
        <StatCard
          index={3}
          label="Total earned"
          value={metrics.totalEarnedUsd}
          format={(n) => formatUsd(n)}
          icon="Coins"
          tone="gain"
          hint="Returns credited to date"
        />
      </div>

      {/* Chart + side column */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <PortfolioChart series={series} />
        </div>
        <div>
          <WalletBalances balances={wallet} />
        </div>
      </div>

      {/* Investments + transactions */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Active investments */}
        <div className="card p-5 sm:p-6 xl:col-span-2">
          <CardHeader
            title="Active investments"
            subtitle={activeInvestments.length > 0 ? `${activeInvestments.length} in progress` : undefined}
            action={
              <Link href="/user/investments" className="focus-ring inline-flex items-center gap-1 rounded-lg text-sm font-medium text-brand-soft hover:text-brand">
                View all
                <Icon.ArrowRight size={14} />
              </Link>
            }
          />
          {activeInvestments.length === 0 ? (
            <EmptyState
              icon={<Icon.Plans size={22} />}
              title="No active investments"
              description="Explore our plans to put your funds to work with transparent, projected returns."
              action={
                <Link href="/user/plans" className="focus-ring inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white hover:brightness-110">
                  Browse plans
                  <Icon.ArrowRight size={15} />
                </Link>
              }
              compact
            />
          ) : (
            <ul className="divide-y divide-line-strong/[0.07]">
              {activeInvestments.map((inv) => (
                <li key={inv.id}>
                  <InvestmentRow investment={inv} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent transactions */}
        <div className="card p-5 sm:p-6">
          <CardHeader
            title="Recent activity"
            action={
              <Link href="/user/transactions" className="focus-ring inline-flex items-center gap-1 rounded-lg text-sm font-medium text-brand-soft hover:text-brand">
                All
                <Icon.ArrowRight size={14} />
              </Link>
            }
          />
          {recentTx.length === 0 ? (
            <EmptyState icon={<Icon.Transactions size={22} />} title="No activity yet" compact />
          ) : (
            <div className="-mx-2">
              {recentTx.map((tx) => (
                <TransactionRow key={tx.id} tx={tx} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
