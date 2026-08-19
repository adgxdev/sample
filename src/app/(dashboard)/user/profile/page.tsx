"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAccount } from "@/context/AccountContext";
import { useToast } from "@/context/ToastContext";
import { PageHeading } from "@/components/dashboard/PageHeading";
import { Avatar } from "@/components/dashboard/Avatar";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Field, Input, PasswordInput } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { CopyButton } from "@/components/ui/CopyButton";
import { Icon } from "@/components/icons/Icon";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";

type Tab = "profile" | "security";

const TABS = [
  { value: "profile" as const, label: "Profile" },
  { value: "security" as const, label: "Security" },
];

export default function ProfilePage() {
  const { state } = useAccount();
  const [tab, setTab] = useState<Tab>("profile");
  const { user } = state;

  return (
    <div>
      <PageHeading title="Profile & security" description="Manage your personal details and account security." />

      {/* Identity header */}
      <div className="card mb-6 flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
        <Avatar firstName={user.firstName} lastName={user.lastName} size={64} className="text-xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-semibold text-ink">{user.firstName} {user.lastName}</h2>
            {user.verificationStatus === "verified" ? (
              <Badge tone="gain" dot>Verified</Badge>
            ) : user.verificationStatus === "pending" ? (
              <Badge tone="pending" dot>Verification pending</Badge>
            ) : (
              <Badge tone="neutral" dot>Unverified</Badge>
            )}
          </div>
          <p className="mt-0.5 text-sm text-muted">@{user.username} · Member since {formatDate(user.createdAt)}</p>
        </div>
      </div>

      <div className="mb-6 -mx-1 overflow-x-auto pb-1 no-scrollbar">
        <Tabs items={TABS} value={tab} onChange={setTab} layoutId="profile-tab" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
        >
          {tab === "profile" ? <ProfileTab /> : <SecurityTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function ProfileTab() {
  const { state, updateProfile } = useAccount();
  const { success } = useToast();
  const { user } = state;

  const [form, setForm] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    country: user.country,
  });
  const [saving, setSaving] = useState(false);

  const dirty =
    form.firstName !== user.firstName ||
    form.lastName !== user.lastName ||
    form.phone !== user.phone ||
    form.country !== user.country;

  function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      updateProfile(form);
      setSaving(false);
      success("Profile updated", "Your details have been saved.");
    }, 700);
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <form onSubmit={save} className="card p-5 sm:p-6 xl:col-span-2">
        <h3 className="font-display text-base font-semibold text-ink">Personal details</h3>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="First name">
            {(id) => <Input id={id} value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />}
          </Field>
          <Field label="Last name">
            {(id) => <Input id={id} value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />}
          </Field>
          <Field label="Email" hint="Contact support to change your email.">
            {(id, describedBy) => <Input id={id} aria-describedby={describedBy} value={user.email} disabled />}
          </Field>
          <Field label="Phone">
            {(id) => <Input id={id} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />}
          </Field>
          <Field label="Country">
            {(id) => <Input id={id} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />}
          </Field>
          <Field label="Username" hint="Your public handle.">
            {(id, describedBy) => <Input id={id} aria-describedby={describedBy} value={`@${user.username}`} disabled />}
          </Field>
        </div>
        <div className="mt-6 flex justify-end">
          <Button type="submit" loading={saving} disabled={!dirty}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>

      {/* Referral */}
      <div className="card h-fit p-5 sm:p-6">
        <h3 className="font-display text-base font-semibold text-ink">Refer a friend</h3>
        <p className="mt-1.5 text-sm text-muted">Share your code. Referral rewards are credited per our program terms.</p>
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-line-strong/15 bg-overlay px-3.5 py-3">
          <code className="font-mono text-sm font-semibold tracking-wider text-ink">{user.referralCode}</code>
          <CopyButton value={user.referralCode} label="Copy" />
        </div>
        <div className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-faint">
          <Icon.Info size={14} className="mt-0.5 shrink-0" />
          Reward amounts and eligibility are illustrative in this demo and set by the program terms in production.
        </div>
      </div>
    </div>
  );
}

function SecurityTab() {
  const { state, toggle2fa } = useAccount();
  const { success, info } = useToast();
  const { user } = state;

  const [pwd, setPwd] = useState({ current: "", next: "", confirm: "" });
  const [savingPwd, setSavingPwd] = useState(false);

  function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (pwd.next.length < 8) return info("Password too short", "Use at least 8 characters.");
    if (pwd.next !== pwd.confirm) return info("Passwords don't match", "Re-enter your new password.");
    setSavingPwd(true);
    setTimeout(() => {
      setSavingPwd(false);
      setPwd({ current: "", next: "", confirm: "" });
      success("Password changed", "Your password has been updated (demo).");
    }, 700);
  }

  function handle2fa() {
    const next = !user.twoFactorEnabled;
    toggle2fa(next);
    if (next) success("Two-factor enabled", "Your account now requires a second factor at sign-in.");
    else info("Two-factor disabled", "We recommend keeping 2FA on for better security.");
  }

  const sessions = [
    { device: "Chrome · Windows", location: "Lagos, NG", current: true, when: "Active now" },
    { device: "Safari · iPhone", location: "Lagos, NG", current: false, when: "2 days ago" },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      {/* 2FA */}
      <div className="card p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", user.twoFactorEnabled ? "bg-gain/10 text-gain" : "bg-elevated text-muted")}>
            <Icon.ShieldLock size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-semibold text-ink">Two-factor authentication</h3>
              <Badge tone={user.twoFactorEnabled ? "gain" : "neutral"}>{user.twoFactorEnabled ? "On" : "Off"}</Badge>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Add a second layer of security using an authenticator app. Strongly recommended for accounts holding funds.
            </p>
          </div>
        </div>
        <Button
          variant={user.twoFactorEnabled ? "outline" : "primary"}
          className="mt-4"
          fullWidth
          onClick={handle2fa}
        >
          {user.twoFactorEnabled ? "Disable two-factor" : "Enable two-factor"}
        </Button>
      </div>

      {/* Change password */}
      <form onSubmit={changePassword} className="card p-5 sm:p-6">
        <h3 className="font-display text-base font-semibold text-ink">Change password</h3>
        <div className="mt-4 space-y-4">
          <Field label="Current password">
            {(id) => <PasswordInput id={id} value={pwd.current} onChange={(e) => setPwd({ ...pwd, current: e.target.value })} autoComplete="current-password" />}
          </Field>
          <Field label="New password" hint="At least 8 characters.">
            {(id, describedBy) => <PasswordInput id={id} aria-describedby={describedBy} value={pwd.next} onChange={(e) => setPwd({ ...pwd, next: e.target.value })} autoComplete="new-password" />}
          </Field>
          <Field label="Confirm new password">
            {(id) => <PasswordInput id={id} value={pwd.confirm} onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} autoComplete="new-password" />}
          </Field>
        </div>
        <div className="mt-5 flex justify-end">
          <Button type="submit" loading={savingPwd}>{savingPwd ? "Updating…" : "Update password"}</Button>
        </div>
      </form>

      {/* Active sessions */}
      <div className="card p-5 sm:p-6 xl:col-span-2">
        <h3 className="font-display text-base font-semibold text-ink">Active sessions</h3>
        <p className="mt-1 text-sm text-muted">Devices currently signed in to your account.</p>
        <ul className="mt-4 divide-y divide-line-strong/[0.07]">
          {sessions.map((s) => (
            <li key={s.device} className="flex items-center gap-3 py-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-elevated text-muted">
                <Icon.Globe size={17} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-sm font-medium text-ink">
                  {s.device}
                  {s.current ? <Badge tone="gain">This device</Badge> : null}
                </p>
                <p className="text-xs text-faint">{s.location} · {s.when}</p>
              </div>
              {!s.current ? (
                <button className="focus-ring rounded-lg px-2.5 py-1.5 text-xs font-medium text-loss transition-colors hover:bg-loss/10">
                  Revoke
                </button>
              ) : null}
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-line-strong/10 bg-elevated/40 p-3.5 text-xs leading-relaxed text-muted">
          <Icon.Shield size={15} className="mt-0.5 shrink-0 text-brand-soft" />
          Session management is illustrative in this demo. In production, revoking a session ends it immediately across your account.
        </div>
      </div>
    </div>
  );
}
