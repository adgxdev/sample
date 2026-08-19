"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Field, Input, PasswordInput } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Icon } from "@/components/icons/Icon";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { useToast } from "@/context/ToastContext";
import { ADMIN_CREDENTIALS } from "@/config/admin";
import { isEmail } from "@/lib/validate";

type Errors = Partial<Record<"email" | "password" | "form", string>>;

/**
 * Operator sign-in form. Mirrors the customer login but authenticates against
 * the SEPARATE admin session and requires the exact seeded operator credentials
 * (the customer demo accepts any well-formed input; operations must not).
 */
export function AdminLoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { login } = useAdminAuth();
  const { success } = useToast();

  const redirectTo = safeRedirect(params.get("from"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  function validate(): boolean {
    const next: Errors = {};
    if (!isEmail(email)) next.email = "Enter your operator email.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setErrors({});
    const res = await login(email, password, remember);
    if (res.ok) {
      success("Signed in", "Welcome to the operations console.");
      router.push(redirectTo);
      return;
    }
    setSubmitting(false);
    setErrors({ form: res.error ?? "We couldn't sign you in. Please try again." });
  }

  function fillDemo() {
    setEmail(ADMIN_CREDENTIALS.email);
    setPassword(ADMIN_CREDENTIALS.password);
    setErrors({});
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 flex items-center justify-between">
        <Logo href="/" />
        <ThemeToggle />
      </div>

      <div className="card p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-soft">
            <Icon.ShieldLock size={22} />
          </span>
          <div>
            <h1 className="font-display text-xl font-semibold tracking-tight text-ink">Operations console</h1>
            <p className="text-sm text-muted">Sign in with your operator credentials.</p>
          </div>
        </div>

        {/* Demo credentials helper */}
        <div className="mb-6 rounded-xl border border-brand/20 bg-brand/5 p-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-soft">
              <Icon.Sparkles size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">Demo operator account</p>
              <p className="mt-0.5 break-words text-xs text-muted">
                {ADMIN_CREDENTIALS.email} · {ADMIN_CREDENTIALS.password}
              </p>
              <button
                type="button"
                onClick={fillDemo}
                className="focus-ring mt-2 inline-flex items-center gap-1.5 rounded text-xs font-semibold text-brand-soft hover:text-brand"
              >
                Fill operator credentials
                <Icon.ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>

        {errors.form ? (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-loss/25 bg-loss/5 p-3.5 text-sm text-loss"
            role="alert"
          >
            <Icon.Alert size={17} className="mt-0.5 shrink-0" />
            <span>{errors.form}</span>
          </motion.div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <Field label="Operator email" error={errors.email}>
            {(id, describedBy) => (
              <Input
                id={id}
                aria-describedby={describedBy}
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@meridian.finance"
                invalid={!!errors.email}
                autoFocus
              />
            )}
          </Field>

          <Field label="Password" error={errors.password}>
            {(id, describedBy) => (
              <PasswordInput
                id={id}
                aria-describedby={describedBy}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                invalid={!!errors.password}
              />
            )}
          </Field>

          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="focus-ring h-4 w-4 rounded border-line-strong/30 bg-overlay text-brand accent-brand"
            />
            Keep me signed in on this device
          </label>

          <Button type="submit" fullWidth size="lg" loading={submitting}>
            {submitting ? "Signing in…" : "Sign in to console"}
            {!submitting ? <Icon.ArrowRight size={18} /> : null}
          </Button>
        </form>
      </div>

      <p className="mt-6 text-center text-xs leading-relaxed text-faint">
        Demo operations gate — not real authentication. Production must enforce operator
        authorization on the server with roles, MFA, and audit logging.
        <br />
        <Link href="/" className="focus-ring rounded font-medium text-brand-soft hover:text-brand">
          Back to website
        </Link>
      </p>
    </div>
  );
}

/** Only allow same-site relative admin redirects to avoid open-redirect abuse. */
function safeRedirect(from: string | null): string {
  if (from && from.startsWith("/admin") && !from.startsWith("//")) return from;
  return "/admin";
}
