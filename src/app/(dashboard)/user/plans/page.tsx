"use client";

import { useState } from "react";
import { PLANS } from "@/data/plans";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { PlanCard } from "@/components/marketing/PlanCard";
import { Tabs } from "@/components/ui/Tabs";
import { Icon } from "@/components/icons/Icon";
import { useAccount } from "@/context/AccountContext";
import { formatUsd } from "@/lib/format";
import type { RiskLevel } from "@/types";

type Filter = "all" | RiskLevel;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Conservative", label: "Conservative" },
  { value: "Balanced", label: "Balanced" },
  { value: "Growth", label: "Growth" },
  { value: "High", label: "High" },
];

export default function DashboardPlansPage() {
  const { wallet } = useAccount();
  const [filter, setFilter] = useState<Filter>("all");

  const availableUsd = wallet.find((b) => b.asset === "USD")?.available ?? 0;
  const visible = PLANS.filter((p) => filter === "all" || p.riskLevel === filter);

  return (
    <div>
      <PageHeading
        title="Investment plans"
        description="Choose a plan that matches your goals and risk appetite. Every rate is projected and illustrative — never guaranteed."
        actions={
          <div className="flex items-center gap-2 rounded-xl border border-line-strong/12 bg-surface px-3.5 py-2 text-sm">
            <Icon.Wallet size={16} className="text-brand-soft" />
            <span className="text-muted">Available</span>
            <span className="font-semibold text-ink tabular">{formatUsd(availableUsd)}</span>
          </div>
        }
      />

      <div className="mb-6 -mx-1 overflow-x-auto pb-1 no-scrollbar">
        <Tabs items={FILTERS} value={filter} onChange={setFilter} size="sm" layoutId="plan-filter" />
      </div>

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line-strong/20 px-6 py-12 text-center text-sm text-muted">
          No plans match this filter.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((plan) => (
            <PlanCard key={plan.id} plan={plan} href={`/user/plans/${plan.id}`} highlight={plan.id === "plan_classic"} />
          ))}
        </div>
      )}

      <p className="mt-8 flex items-start gap-2 rounded-xl border border-line-strong/10 bg-elevated/40 p-4 text-xs leading-relaxed text-muted">
        <Icon.Info size={15} className="mt-0.5 shrink-0 text-brand-soft" />
        Investment involves risk, including possible loss of principal. Projected returns are illustrative, not guaranteed, and depend on plan performance. Review each plan&apos;s disclosure and our{" "}
        <a href="/risk-disclosure" className="font-medium text-brand-soft hover:underline">risk disclosure</a> before investing.
      </p>
    </div>
  );
}
