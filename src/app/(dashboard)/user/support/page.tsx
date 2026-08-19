"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAccount } from "@/context/AccountContext";
import { useToast } from "@/context/ToastContext";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Textarea, Select } from "@/components/ui/Input";
import { StatusBadge, Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/icons/Icon";
import { Avatar } from "@/components/dashboard/Avatar";
import { nextId } from "@/lib/ledger";
import { relativeTime, formatDateTime } from "@/lib/format";
import type { SupportTicket, TicketCategory, TicketPriority } from "@/types";
import { cn } from "@/lib/cn";

const CATEGORIES: TicketCategory[] = ["Account", "Deposit", "Withdrawal", "Investment", "Exchange", "Other"];
const PRIORITIES: TicketPriority[] = ["Low", "Normal", "High"];

export default function SupportPage() {
  const { state } = useAccount();
  const [activeId, setActiveId] = useState<string | null>(state.tickets[0]?.id ?? null);
  const [composeOpen, setComposeOpen] = useState(false);

  const active = useMemo(
    () => state.tickets.find((t) => t.id === activeId) ?? null,
    [state.tickets, activeId],
  );

  return (
    <div>
      <PageHeading
        title="Support"
        description="Get help from our team. We typically respond within a few hours."
        actions={
          <Button onClick={() => setComposeOpen(true)}>
            <Icon.Support size={17} />
            New ticket
          </Button>
        }
      />

      {state.tickets.length === 0 ? (
        <EmptyState
          icon={<Icon.Support size={24} />}
          title="No support tickets"
          description="Open a ticket and our team will get back to you. You can track the conversation here."
          action={<Button onClick={() => setComposeOpen(true)}>Open a ticket</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Ticket list */}
          <div className="xl:col-span-1">
            <ul className="space-y-2.5">
              {state.tickets.map((t) => (
                <li key={t.id}>
                  <button
                    onClick={() => setActiveId(t.id)}
                    className={cn(
                      "focus-ring w-full rounded-2xl border p-4 text-left transition-colors",
                      t.id === activeId ? "border-brand/40 bg-brand/[0.04]" : "border-line-strong/12 hover:border-line-strong/25 hover:bg-elevated/40",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-faint">{t.number}</span>
                      <StatusBadge status={t.status} />
                    </div>
                    <p className="mt-1.5 truncate text-sm font-semibold text-ink">{t.subject}</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <Badge tone="neutral">{t.category}</Badge>
                      <span className="text-xs text-faint">{relativeTime(t.updatedAt)}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Conversation */}
          <div className="xl:col-span-2">
            {active ? <TicketThread ticket={active} /> : (
              <div className="card grid h-full min-h-[20rem] place-items-center p-6 text-center text-sm text-muted">
                Select a ticket to view the conversation.
              </div>
            )}
          </div>
        </div>
      )}

      <ComposeModal open={composeOpen} onClose={() => setComposeOpen(false)} onCreated={(id) => setActiveId(id)} />
    </div>
  );
}

function TicketThread({ ticket }: { ticket: SupportTicket }) {
  const { state, addMessage } = useAccount();
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [ticket.messages.length]);

  function send(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    addMessage(ticket.id, {
      id: nextId("msg"),
      author: "user",
      authorName: `${state.user.firstName} ${state.user.lastName}`,
      body,
      createdAt: new Date().toISOString(),
    });
    setDraft("");
  }

  const closed = ticket.status === "Resolved" || ticket.status === "Closed";

  return (
    <div className="card flex h-full flex-col p-0">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-line-strong/10 p-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-display text-base font-semibold text-ink">{ticket.subject}</h3>
            <StatusBadge status={ticket.status} />
          </div>
          <p className="mt-0.5 text-xs text-faint">
            {ticket.number} · {ticket.category} · Priority: {ticket.priority} · Opened {formatDateTime(ticket.createdAt)}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5" style={{ maxHeight: "26rem" }}>
        {ticket.messages.map((m) => {
          const isUser = m.author === "user";
          return (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={cn("flex gap-3", isUser && "flex-row-reverse")}
            >
              {isUser ? (
                <Avatar firstName={state.user.firstName} lastName={state.user.lastName} size={32} />
              ) : (
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand/10 text-brand-soft ring-1 ring-inset ring-brand/20">
                  <Icon.Shield size={16} />
                </span>
              )}
              <div className={cn("max-w-[80%]", isUser && "text-right")}>
                <div
                  className={cn(
                    "rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                    isUser ? "bg-brand text-white" : "border border-line-strong/12 bg-elevated/60 text-ink",
                  )}
                >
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
          This ticket is {ticket.status.toLowerCase()}. Open a new ticket if you need further help.
        </div>
      ) : (
        <form onSubmit={send} className="flex items-end gap-2 border-t border-line-strong/10 p-4">
          <div className="flex-1">
            <label htmlFor="reply" className="sr-only">Reply to support</label>
            <Textarea
              id="reply"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type your reply…"
              className="min-h-[52px] resize-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(e);
                }
              }}
            />
          </div>
          <Button type="submit" disabled={!draft.trim()} aria-label="Send reply">
            <Icon.ArrowRight size={18} />
          </Button>
        </form>
      )}
    </div>
  );
}

function ComposeModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const { state, addTicket } = useAccount();
  const { success } = useToast();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<TicketCategory>("Account");
  const [priority, setPriority] = useState<TicketPriority>("Normal");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const valid = subject.trim().length > 2 && message.trim().length > 4;

  function submit() {
    if (!valid) return;
    setSubmitting(true);
    const now = new Date().toISOString();
    const id = nextId("ticket");
    const number = `SUP-${String(Math.floor(100000 + Math.random() * 899999))}`;
    const ticket: SupportTicket = {
      id,
      number,
      userId: state.user.id,
      subject: subject.trim(),
      category,
      priority,
      status: "Open",
      createdAt: now,
      updatedAt: now,
      messages: [
        {
          id: nextId("msg"),
          author: "user",
          authorName: `${state.user.firstName} ${state.user.lastName}`,
          body: message.trim(),
          createdAt: now,
        },
      ],
    };
    setTimeout(() => {
      addTicket(ticket);
      setSubmitting(false);
      onCreated(id);
      onClose();
      setSubject("");
      setMessage("");
      setCategory("Account");
      setPriority("Normal");
      success("Ticket created", `${number} — our team will respond shortly.`);
    }, 700);
  }

  return (
    <Modal
      open={open}
      onClose={() => !submitting && onClose()}
      title="New support ticket"
      description="Tell us what's going on and we'll help."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={submit} loading={submitting} disabled={!valid}>
            {submitting ? "Submitting…" : "Create ticket"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Subject" required>
          {(id) => <Input id={id} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Briefly, what do you need help with?" />}
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Category">
            {(id) => (
              <Select id={id} value={category} onChange={(e) => setCategory(e.target.value as TicketCategory)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
            )}
          </Field>
          <Field label="Priority">
            {(id) => (
              <Select id={id} value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </Select>
            )}
          </Field>
        </div>
        <Field label="Message" required>
          {(id) => <Textarea id={id} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe your issue in detail…" />}
        </Field>
      </div>
    </Modal>
  );
}
