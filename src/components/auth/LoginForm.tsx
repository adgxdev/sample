"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Field, Input, PasswordInput } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/icons/Icon";
import { useAuth, DEMO_CREDENTIALS } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { isEmail } from "@/lib/validate";

type Errors = Partial<Record<"identifier" | "password" | "form", string>>;

/** Sign-in form. Client-side validation + demo auth, then routes to the app. */
export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { login } = useAuth();
  const { success } = useToast();

  const redirectTo = safeRedirect(params.get("from"));
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  function validate(): boolean {
    const next: Errors = {};
    if (!isEmail(identifier)) next.identifier = "Enter the email you registered with.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setErrors({});
    const res = await login(identifier, password, remember);
    if (res.ok) {
      success("Welcome back", "You're signed in to the demo.");
      router.push(redirectTo);
      return;
    }
    setSubmitting(false);
    setErrors({ form: res.error ?? "We couldn't sign you in. Please try again." });
  }

  function fillDemo() {
    setIdentifier(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    setErrors({});
  }

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">Welcome back</h1>
        <p className="mt-2 text-sm text-muted">Sign in to your Meridian account to continue.</p>
      </header>

      {/* Demo credentials helper */}
      <div className="mb-6 rounded-xl border border-brand/20 bg-brand/5 p-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-soft">
            <Icon.Sparkles size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">Explore with the demo account</p>
            <p className="mt-0.5 break-words text-xs text-muted">
              {DEMO_CREDENTIALS.email} · {DEMO_CREDENTIALS.password}
            </p>
            <button
              type="button"
              onClick={fillDemo}
              className="focus-ring mt-2 inline-flex items-center gap-1.5 rounded text-xs font-semibold text-brand-soft hover:text-brand"
            >
              Fill demo credentials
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
        <Field label="Email" error={errors.identifier}>
          {(id, describedBy) => (
            <Input
              id={id}
              aria-describedby={describedBy}
              type="email"
              autoComplete="email"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@example.com"
              invalid={!!errors.identifier}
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

        <div className="flex items-center justify-between">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="focus-ring h-4 w-4 rounded border-line-strong/30 bg-overlay text-brand accent-brand"
            />
            Remember this device
          </label>
          <Link
            href="/forgot-password"
            className="focus-ring rounded text-sm font-medium text-brand-soft hover:text-brand"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" fullWidth size="lg" loading={submitting}>
          {submitting ? "Signing in…" : "Sign in"}
          {!submitting ? <Icon.ArrowRight size={18} /> : null}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        New to Meridian?{" "}
        <Link href="/register" className="focus-ring rounded font-semibold text-brand-soft hover:text-brand">
          Create an account
        </Link>
      </p>
    </div>
  );
}

/** Only allow same-site relative redirects to avoid open-redirect abuse. */
function safeRedirect(from: string | null): string {
  if (from && from.startsWith("/") && !from.startsWith("//")) return from;
  return "/user/dashboard";
}
