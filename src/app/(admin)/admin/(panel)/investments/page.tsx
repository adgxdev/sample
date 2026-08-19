"use client";

import { useMemo, useState } from "react";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { Table, THead, TH, TR, TD } from "@/components/ui/Table";
import { Tabs } from "@/components/ui/Tabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Icon } from "@/components/icons/Icon";
import { UserCell } from "@/components/admin/UserCell";
import { useAdmin } from "@/context/AdminContext";
import { allInvestments } from "@/services/admin";
import { formatUsd, formatDate } from "@/lib/format";
import type { SeedInvestment } from "@/data/demo";

type Filter = "all" | SeedInvestment["status"];

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Active", label: "Active" },
  { value: "Pending", label: "Pending" },
  { value: "Matured", label: "Matured" },
  { value: "Completed", label: "Completed" },
];

export default function AdminInvestmentsPage() {
  const { state } = useAdmin();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const all = useMemo(() => allInvestments(state), [state]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all
      .filter((r) => (filter === "all" ? true : r.investment.status === filter))
      .filter((r) => {
        if (!q) return true;
        return (
          r.investment.planName.toLowerCase().includes(q) ||
          `${r.user.firstName} ${r.user.lastName}`.toLowerCase().includes(q) ||
          r.user.email.toLowerCase().includes(q)
        );
      });
  }, [all, filter, query]);

  const stats = useMemo(() => {
    let activePrincipal = 0;
    let projected = 0;
    let realized = 0;
    let activeCount = 0;
    for (const r of all) {
      if (r.investment.status === "Active") {
        activePrincipal += r.investment.principalAmount;
        activeCount += 1;
      }
      projected += r.investment.projectedReturn;
      realized += r.investment.realizedReturn;
    }
    return { activePrincipal, projected, realized, activeCount };
  }, [all]);

  return (
    <div>
      <PageHeading
        title="Investments"
        description="Every plan opened across the platform. Principal and returns are illustrative projections — never guaranteed."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Active principal" value={stats.activePrincipal} format={(n) => formatUsd(n)} icon="Layers" tone="brand" index={0} hint={`${stats.activeCount} active plans`} />
        <StatCard label="Projected returns" value={stats.projected} format={(n) => formatUsd(n)} icon="Chart" tone="info" index={1} hint="Illustrative, not guaranteed" />
        <StatCard label="Realized returns" value={stats.realized} format={(n) => formatUsd(n)} icon="Coins" tone="gain" index={2} hint="Credited to date" />
        <StatCard label="Total plans" value={all.length} format={(n) => String(n)} icon="Plans" tone="neutral" index={3} hint="All statuses" />
      </div>

      <div className="mt-6 mb-5 space-y-3">
        <div className="-mx-1 overflow-x-auto pb-1 no-scrollbar">
          <Tabs items={FILTERS} value={filter} onChange={setFilter} size="sm" layoutId="admin-inv-filter" />
        </div>
        <div className="relative sm:w-80">
          <Icon.Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search plan or customer" className="pl-10" aria-label="Search investments" />
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Icon.Layers size={24} />}
          title="No investments found"
          description={query || filter !== "all" ? "Try adjusting your filters or search." : "Customer investments will appear here."}
        />
      ) : (
        <Card className="p-0">
          <div className="hidden md:block">
            <Table>
              <THead>
                <TR>
                  <TH>Customer</TH>
                  <TH>Plan</TH>
                  <TH align="right">Principal</TH>
                  <TH align="right">Projected</TH>
                  <TH align="right">Realized</TH>
                  <TH>Maturity</TH>
                  <TH>Status</TH>
                </TR>
              </THead>
              <tbody>
                {rows.map((r) => (
                  <TR key={r.investment.id}>
                    <TD>
                      <UserCell user={r.user} href={`/admin/users/${r.user.id}`} />
                    </TD>
                    <TD>
                      <p className="text-sm font-medium text-ink">{r.investment.planName}</p>
                      <p className="text-[11px] text-faint">Opened {formatDate(r.investment.createdAt)}</p>
                    </TD>
                    <TD align="right" className="tabular text-ink">{formatUsd(r.investment.principalAmount)}</TD>
                    <TD align="right" className="tabular text-muted">{formatUsd(r.investment.projectedReturn)}</TD>
                    <TD align="right" className="tabular text-gain">{formatUsd(r.investment.realizedReturn)}</TD>
                    <TD className="whitespace-nowrap text-muted">{formatDate(r.investment.maturityDate)}</TD>
                    <TD>
                      <StatusBadge status={r.investment.status} />
                    </TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          </div>

          {/* Mobile list */}
          <ul className="divide-y divide-line-strong/[0.07] md:hidden">
            {rows.map((r) => (
              <li key={r.investment.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <UserCell user={r.user} href={`/admin/users/${r.user.id}`} secondary={r.investment.planName} />
                  <StatusBadge status={r.investment.status} />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <MiniFig label="Principal" value={formatUsd(r.investment.principalAmount)} />
                  <MiniFig label="Projected" value={formatUsd(r.investment.projectedReturn)} />
                  <MiniFig label="Realized" value={formatUsd(r.investment.realizedReturn)} tone="gain" />
                </div>
                <p className="mt-2 text-center text-[11px] text-faint">Matures {formatDate(r.investment.maturityDate)}</p>
              </li>
            ))}
          </ul>
          <p className="border-t border-line-strong/10 px-4 py-3 text-xs text-muted">
            Showing {rows.length} of {all.length} investments. Projected figures are illustrative.
          </p>
        </Card>
      )}
    </div>
  );
}

function MiniFig({ label, value, tone }: { label: string; value: string; tone?: "gain" }) {
  return (
    <div className="rounded-lg border border-line-strong/10 bg-elevated/30 py-2">
      <p className="text-[10px] uppercase tracking-wide text-faint">{label}</p>
      <p className={"text-sm font-semibold tabular " + (tone === "gain" ? "text-gain" : "text-ink")}>{value}</p>
    </div>
  );
}
