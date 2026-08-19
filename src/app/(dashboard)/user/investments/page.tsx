"use client";

import { useMemo, useState } from "react";
import { useAccount } from "@/context/AccountContext";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { InvestmentCard } from "@/components/dashboard/InvestmentCard";
import { StatCard } from "@/components/dashboard/StatCard";
import { Tabs } from "@/components/ui/Tabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/icons/Icon";
import { formatUsd } from "@/lib/format";
import type { SeedInvestment } from "@/data/demo";

type Filter = "all" | "active" | "closed";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "closed", label: "Closed" },
];

const ACTIVE_STATUSES: SeedInvestment["status"][] = ["Active", "Pending"];

export default function InvestmentsPage() {
  const { state, metrics } = useAccount();
  const [filter, setFilter] = useState<Filter>("all");

  const { active, closed } = useMemo(() => {
    const active = state.investments.filter((i) => ACTIVE_STATUSES.includes(i.status));
    const closed = state.investments.filter((i) => !ACTIVE_STATUSES.includes(i.status));
    return { active, closed };
  }, [state.investments]);

  const visible = filter === "active" ? active : filter === "closed" ? closed : state.investments;

  // Realized return is only counted from closed investments (PRD: never present
  // projected as realized). Projected total is shown separately and labeled.
  const realizedTotal = closed.reduce((sum, i) => sum + i.realizedReturn, 0);
  const projectedActive = active.reduce((sum, i) => sum + i.projectedReturn, 0);

  return (
    <div>
      <PageHeading
        title="Your investments"
        description="Track active positions and review closed plans. Projected figures are illustrative and accrue over each term — never guaranteed."
        actions={
          <ButtonLink href="/user/plans">
            <Icon.Plans size={17} />
            New investment
          </ButtonLink>
        }
      />

      {/* Summary */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          index={0}
          label="Active principal"
          value={metrics.activeInvestmentUsd}
          format={(n) => formatUsd(n)}
          icon="Plans"
          tone="brand"
          hint={`${active.length} active ${active.length === 1 ? "plan" : "plans"}`}
        />
        <StatCard
          index={1}
          label="Projected (active)"
          value={projectedActive}
          format={(n) => formatUsd(n)}
          icon="Chart"
          tone="pending"
          hint="Illustrative, not guaranteed"
        />
        <StatCard
          index={2}
          label="Realized return"
          value={realizedTotal}
          format={(n) => formatUsd(n)}
          icon="Coins"
          tone="gain"
          hint="Credited from closed plans"
        />
      </div>

      <div className="mb-6 -mx-1 overflow-x-auto pb-1 no-scrollbar">
        <Tabs items={FILTERS} value={filter} onChange={setFilter} size="sm" layoutId="investments-filter" />
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Icon.Plans size={24} />}
          title={filter === "closed" ? "No closed investments yet" : "No investments to show"}
          description={
            filter === "closed"
              ? "Once a plan reaches maturity it will appear here with its realized return."
              : "Put your funds to work with a plan that matches your goals and risk appetite."
          }
          action={
            filter !== "closed" ? (
              <ButtonLink href="/user/plans">
                Browse plans
                <Icon.ArrowRight size={16} />
              </ButtonLink>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((inv) => (
            <InvestmentCard key={inv.id} investment={inv} />
          ))}
        </div>
      )}
    </div>
  );
}
