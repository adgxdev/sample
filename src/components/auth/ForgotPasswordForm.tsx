"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Field, Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/icons/Icon";
import { useAuth } from "@/context/AuthContext";
import { isEmail } from "@/lib/validate";

/**
 * Password reset request. On submit we always show the same confirmation
 * regardless of whether the address exists — an account-enumeration safeguard.
 * No email is actually sent in the demo, and we say so.
 */
export function ForgotPasswordForm() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setError(undefined);
    setSubmitting(true);
    await requestPasswordReset(email);
    setSubmitting(false);
    setSent(true);
  }

  return (
    <div>
      <AnimatePresence mode="wait" initial={false}>
        {sent ? (
          <motion.div key="sent" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gain/10 text-gain">
              <Icon.Mail size={28} />
            </div>
            <h1 className="mt-5 font-display text-2xl font-semibold tracking-tight text-ink">Check your inbox</h1>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
              If an account exists for <span className="font-medium text-ink">{email}</span>, we&apos;ve sent a link to
              reset your password. It may take a minute to arrive.
            </p>
            <p className="mx-auto mt-3 max-w-sm text-xs leading-relaxed text-faint">
              This is a demo, so no email is actually sent. In production the link would expire for your security.
            </p>
            <div className="mt-7 space-y-3">
              <Button variant="secondary" fullWidth onClick={() => { setSent(false); setEmail(""); }}>
                Use a different email
              </Button>
              <Link href="/login" className="focus-ring inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold text-brand-soft hover:text-brand">
                <Icon.ChevronRight size={15} className="rotate-180" />
                Back to sign in
              </Link>
            </div>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <header className="mb-8">
              <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">Reset your password</h1>
              <p className="mt-2 text-sm text-muted">
                Enter the email associated with your account and we&apos;ll send you a link to reset your password.
              </p>
            </header>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <Field label="Email" error={error}>
                {(id, describedBy) => (
                  <Input
                    id={id}
                    aria-describedby={describedBy}
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); if (error) setError(undefined); }}
                    placeholder="you@example.com"
                    invalid={!!error}
                    autoFocus
                  />
                )}
              </Field>

              <Button type="submit" fullWidth size="lg" loading={submitting}>
                {submitting ? "Sending…" : "Send reset link"}
                {!submitting ? <Icon.ArrowRight size={18} /> : null}
              </Button>
            </form>

            <p className="mt-8 text-center text-sm text-muted">
              Remembered it?{" "}
              <Link href="/login" className="focus-ring rounded font-semibold text-brand-soft hover:text-brand">
                Back to sign in
              </Link>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
