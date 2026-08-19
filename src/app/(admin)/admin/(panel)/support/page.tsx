"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Textarea } from "@/components/ui/Input";
import { Icon } from "@/components/icons/Icon";
import { Avatar } from "@/components/dashboard/Avatar";
import { UserCell } from "@/components/admin/UserCell";
import { useAdmin } from "@/context/AdminContext";
import { useToast } from "@/context/ToastContext";
import { ticketQueue, type TicketRow } from "@/services/admin";
import { relativeTime, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/cn";

type Filter = "open" | "all";

export default function AdminSupportPage() {
  const { state, metrics } = useAdmin();
  const [filter, setFilter] = useState<Filter>("open");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const base = ticketQueue(state);
    const q = query.trim().toLowerCase();
    return base
      .filter((r) => (filter === "open" ? r.ticket.status === "Open" || r.ticket.status === "Pending" : true))
      .filter((r) => {
        if (!q) return true;
        return (
          r.ticket.subject.toLowerCase().includes(q) ||
          r.ticket.number.toLowerCase().includes(q) ||
          `${r.user.firstName} ${r.user.lastName}`.toLowerCase().includes(q) ||
          r.user.email.toLowerCase().includes(q)
        );
      });
  }, [state, filter, query]);

  const active = useMemo(() => {
    const found = ticketQueue(state).find((r) => r.ticket.id === activeId);
    return found ?? rows[0] ?? null;
  }, [state, activeId, rows]);

  return (
    <div>
      <PageHeading
        title="Support"
        description="Every customer conversation across the platform. Replies notify the customer and post to their ticket thread."
        actions={
          <Badge tone={metrics.openTicketCount > 0 ? "info" : "neutral"}>
            {metrics.openTicketCount} open
          </Badge>
        }
      />

      {ticketQueue(state).length === 0 ? (
        <EmptyState icon={<Icon.Support size={24} />} title="No support tickets" description="When customers reach out, their tickets will appear here." />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Ticket list */}
          <div className="xl:col-span-1">
            <Card className="p-0">
              <div className="space-y-3 border-b border-line-strong/10 p-4">
                <div className="inline-flex rounded-xl border border-line-strong/15 bg-elevated/40 p-1">
                  <FilterTab active={filter === "open"} onClick={() => setFilter("open")}>
                    Open
                  </FilterTab>
                  <FilterTab active={filter === "all"} onClick={() => setFilter("all")}>
                    All
                  </FilterTab>
                </div>
                <div className="relative">
                  <Icon.Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
                  <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tickets…" className="pl-9" aria-label="Search tickets" />
                </div>
              </div>

              {rows.length === 0 ? (
                <div className="p-6">
                  <EmptyState compact icon={<Icon.CheckCircle size={22} />} title="Nothing here" description={filter === "open" ? "No open tickets right now." : "No tickets match your search."} />
                </div>
              ) : (
                <ul className="max-h-[32rem] divide-y divide-line-strong/[0.07] overflow-y-auto">
                  {rows.map((r) => {
                    const selected = active?.ticket.id === r.ticket.id;
                    return (
                      <li key={r.ticket.id}>
                        <button
                          onClick={() => setActiveId(r.ticket.id)}
                          className={cn("focus-ring block w-full p-4 text-left transition-colors", selected ? "bg-brand/[0.05]" : "hover:bg-elevated/40")}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] text-faint">{r.ticket.number}</span>
                            <StatusBadge status={r.ticket.status} />
                          </div>
                          <p className="mt-1 truncate text-sm font-semibold text-ink">{r.ticket.subject}</p>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 text-xs text-muted">
                              <Avatar firstName={r.user.firstName} lastName={r.user.lastName} size={20} />
                              {r.user.firstName} {r.user.lastName}
                            </span>
                            <span className="text-[11px] text-faint">{relativeTime(r.ticket.updatedAt)}</span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          </div>

          {/* Conversation */}
          <div className="xl:col-span-2">
            {active ? (
              <TicketConversation key={active.ticket.id} row={active} />
            ) : (
              <Card className="grid min-h-[24rem] place-items-center text-center text-sm text-muted">Select a ticket to view the conversation.</Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function TicketConversation({ row }: { row: TicketRow }) {
  const { state, replyToTicket, setTicketStatus } = useAdmin();
  const { success } = useToast();
  const userId = row.user.id;

  // Always read the live ticket from the store so replies render immediately.
  const ticket = useMemo(() => {
    for (const mu of state.users) {
      const t = mu.account.tickets.find((x) => x.id === row.ticket.id);
      if (t) return t;
    }
    return row.ticket;
  }, [state, row.ticket]);

  const [draft, setDraft] = useState("");
  const closed = ticket.status === "Resolved" || ticket.status === "Closed";

  function send(resolve: boolean) {
    const body = draft.trim();
    if (!body) return;
    replyToTicket(userId, ticket.id, body, resolve ? "Resolved" : "Pending");
    success(resolve ? "Replied & resolved" : "Reply sent", `${row.user.firstName} has been notified.`);
    setDraft("");
  }

  return (
    <Card className="flex h-full flex-col p-0">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line-strong/10 p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-base font-semibold text-ink">{ticket.subject}</h3>
            <StatusBadge status={ticket.status} />
          </div>
          <p className="mt-1 text-xs text-faint">
            {ticket.number} · {ticket.category} · Priority {ticket.priority} · Opened {formatDateTime(ticket.createdAt)}
          </p>
          <div className="mt-2">
            <UserCell user={row.user} href={`/admin/users/${userId}`} secondary={row.user.email} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          {closed ? (
            <Button size="sm" variant="secondary" onClick={() => setTicketStatus(userId, ticket.id, "Open")}>
              Reopen
            </Button>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => { setTicketStatus(userId, ticket.id, "Resolved"); success("Ticket resolved", "The customer was notified."); }}>
              <Icon.CheckCircle size={15} />
              Resolve
            </Button>
          )}
          <Link href={`/admin/users/${userId}`} className="focus-ring hidden items-center gap-1 rounded-lg px-2 text-sm font-medium text-brand-soft hover:text-brand sm:inline-flex">
            Profile
            <Icon.ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto p-5" style={{ maxHeight: "26rem" }}>
        {ticket.messages.map((m) => {
          const isSupport = m.author === "support";
          return (
            <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className={cn("flex gap-3", isSupport && "flex-row-reverse")}>
              {isSupport ? (
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand/10 text-brand-soft ring-1 ring-inset ring-brand/20">
                  <Icon.Shield size={16} />
                </span>
              ) : (
                <Avatar firstName={row.user.firstName} lastName={row.user.lastName} size={32} />
              )}
              <div className={cn("max-w-[80%]", isSupport && "text-right")}>
                <div className={cn("rounded-2xl px-4 py-2.5 text-sm leading-relaxed", isSupport ? "bg-brand text-white" : "border border-line-strong/12 bg-elevated/60 text-ink")}>
                  {m.body}
                </div>
                <p className="mt-1 px-1 text-[11px] text-faint">
                  {m.authorName} · {relativeTime(m.createdAt)}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Composer */}
      {closed ? (
        <div className="border-t border-line-strong/10 p-4 text-center text-sm text-muted">
          This ticket is {ticket.status.toLowerCase()}. Reopen it to continue the conversation.
        </div>
      ) : (
        <div className="border-t border-line-strong/10 p-4">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type your reply to the customer…"
            className="min-h-[72px]"
            aria-label="Reply to customer"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                send(false);
              }
            }}
          />
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-[11px] text-faint">⌘/Ctrl + Enter to send</span>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="secondary" disabled={!draft.trim()} onClick={() => send(true)}>
                Reply &amp; resolve
              </Button>
              <Button size="sm" disabled={!draft.trim()} onClick={() => send(false)}>
                <Icon.ArrowRight size={15} />
                Send reply
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

function FilterTab({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={"focus-ring rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors " + (active ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink")}
      aria-pressed={active}
    >
      {children}
    </button>
  );
}
