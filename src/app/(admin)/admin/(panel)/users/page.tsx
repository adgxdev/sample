"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Table, THead, TH, TR, TD } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Icon } from "@/components/icons/Icon";
import { UserCell } from "@/components/admin/UserCell";
import { useAdmin } from "@/context/AdminContext";
import { userPortfolioUsd, userOpenCounts } from "@/services/admin";
import { formatUsd, formatDate } from "@/lib/format";

type Filter = "all" | "verified" | "pending" | "unverified" | "suspended";

const VERIFY_TONE = {
  verified: "gain",
  pending: "pending",
  unverified: "neutral",
} as const;

export default function AdminUsersPage() {
  const { state, metrics } = useAdmin();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const users = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.users
      .filter((mu) => {
        if (filter === "suspended") return mu.status === "suspended";
        if (filter !== "all") return mu.account.user.verificationStatus === filter;
        return true;
      })
      .filter((mu) => {
        if (!q) return true;
        const u = mu.account.user;
        return (
          `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.username.toLowerCase().includes(q) ||
          u.country.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => userPortfolioUsd(b) - userPortfolioUsd(a));
  }, [state.users, query, filter]);

  const filters: { key: Filter; label: string; count: number }[] = [
    { key: "all", label: "All", count: metrics.totalUsers },
    { key: "verified", label: "Verified", count: metrics.verifiedUsers },
    { key: "pending", label: "In KYC", count: metrics.pendingKycUsers },
    { key: "suspended", label: "Suspended", count: metrics.suspendedUsers },
  ];

  return (
    <div>
      <PageHeading
        title="Users"
        description="Every customer account. Open a profile to manage verification, adjust balances, review activity, and action their queues."
        actions={<Badge tone="brand">{metrics.totalUsers} accounts</Badge>}
      />

      <Card className="p-0">
        <div className="flex flex-col gap-3 border-b border-line-strong/10 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                aria-pressed={filter === f.key}
                className={
                  "focus-ring inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors " +
                  (filter === f.key ? "bg-brand/10 text-brand-soft" : "text-muted hover:bg-elevated hover:text-ink")
                }
              >
                {f.label}
                <span className="text-xs text-faint">{f.count}</span>
              </button>
            ))}
          </div>
          <div className="relative lg:w-72">
            <Icon.Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, country…"
              className="pl-9"
              aria-label="Search users"
            />
          </div>
        </div>

        {users.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={<Icon.User size={24} />} title="No users found" description="Try a different search or filter." />
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <THead>
                  <TR>
                    <TH>Customer</TH>
                    <TH>Country</TH>
                    <TH>Verification</TH>
                    <TH align="right">Portfolio</TH>
                    <TH align="center">Queues</TH>
                    <TH>Joined</TH>
                    <TH align="right" />
                  </TR>
                </THead>
                <tbody>
                  {users.map((mu) => {
                    const u = mu.account.user;
                    const counts = userOpenCounts(mu);
                    const queued = counts.withdrawals + counts.deposits + counts.tickets;
                    return (
                      <TR key={u.id} onClick={() => router.push(`/admin/users/${u.id}`)}>
                        <TD>
                          <div className="flex items-center gap-2">
                            <UserCell user={u} secondary={`@${u.username}`} />
                            {mu.status === "suspended" ? <Badge tone="loss">Suspended</Badge> : null}
                          </div>
                        </TD>
                        <TD className="text-muted">{u.country}</TD>
                        <TD>
                          <Badge tone={VERIFY_TONE[u.verificationStatus]}>{u.verificationStatus}</Badge>
                        </TD>
                        <TD align="right">
                          <span className="font-semibold text-ink tabular">{formatUsd(userPortfolioUsd(mu))}</span>
                        </TD>
                        <TD align="center">
                          {queued > 0 ? (
                            <Badge tone="pending">{queued} open</Badge>
                          ) : (
                            <span className="text-xs text-faint">Clear</span>
                          )}
                        </TD>
                        <TD className="whitespace-nowrap text-muted">{formatDate(u.createdAt)}</TD>
                        <TD align="right">
                          <Link
                            href={`/admin/users/${u.id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="focus-ring inline-flex items-center gap-1 rounded-lg text-sm font-medium text-brand-soft hover:text-brand"
                          >
                            Manage
                            <Icon.ArrowRight size={15} />
                          </Link>
                        </TD>
                      </TR>
                    );
                  })}
                </tbody>
              </Table>
            </div>

            <ul className="divide-y divide-line-strong/[0.07] md:hidden">
              {users.map((mu) => {
                const u = mu.account.user;
                const counts = userOpenCounts(mu);
                const queued = counts.withdrawals + counts.deposits + counts.tickets;
                return (
                  <li key={u.id}>
                    <Link href={`/admin/users/${u.id}`} className="focus-ring block p-4 hover:bg-elevated/40">
                      <div className="flex items-start justify-between gap-3">
                        <UserCell user={u} secondary={`@${u.username} · ${u.country}`} />
                        <Badge tone={VERIFY_TONE[u.verificationStatus]}>{u.verificationStatus}</Badge>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="font-semibold text-ink tabular">{formatUsd(userPortfolioUsd(mu))}</span>
                        {queued > 0 ? <Badge tone="pending">{queued} open</Badge> : <span className="text-xs text-faint">Queues clear</span>}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </Card>
    </div>
  );
}
