"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Field, Input, PasswordInput, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { PasswordMeter } from "@/components/auth/PasswordMeter";
import { Icon } from "@/components/icons/Icon";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { COUNTRIES } from "@/data/countries";
import { isEmail, passwordStrength } from "@/lib/validate";

type Values = {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string;
  country: string;
  password: string;
  confirm: string;
};
type Errors = Partial<Record<keyof Values | "terms" | "form", string>>;

const EMPTY: Values = {
  firstName: "",
  lastName: "",
  username: "",
  email: "",
  phone: "",
  country: "",
  password: "",
  confirm: "",
};

/** Two-step registration. Step 1 = identity, Step 2 = credentials. */
export function RegisterForm() {
  const router = useRouter();
  const { register } = useAuth();
  const { success } = useToast();

  const [step, setStep] = useState<0 | 1>(0);
  const [values, setValues] = useState<Values>(EMPTY);
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  function set<K extends keyof Values>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validateStep1(): boolean {
    const next: Errors = {};
    if (values.firstName.trim().length < 2) next.firstName = "Enter your first name.";
    if (values.lastName.trim().length < 2) next.lastName = "Enter your last name.";
    if (values.username.trim().length < 3) next.username = "Choose a username (3+ characters).";
    if (!isEmail(values.email)) next.email = "Enter a valid email address.";
    if (!values.country) next.country = "Select your country.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function validateStep2(): boolean {
    const next: Errors = {};
    if (passwordStrength(values.password).score < 2) {
      next.password = "Use at least 8 characters with a mix of cases, numbers, or symbols.";
    }
    if (values.confirm !== values.password) next.confirm = "Passwords don't match.";
    if (!agreed) next.terms = "Please accept the terms to continue.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function next() {
    if (validateStep1()) setStep(1);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateStep2()) return;
    setSubmitting(true);
    setErrors({});
    const res = await register({
      firstName: values.firstName,
      lastName: values.lastName,
      username: values.username,
      email: values.email,
      phone: values.phone,
      country: values.country,
      password: values.password,
    });
    if (res.ok) {
      success("Account created", "Welcome to Meridian — this is a demo account.");
      router.push("/user/dashboard");
      return;
    }
    setSubmitting(false);
    setErrors({ form: res.error ?? "We couldn't create your account. Please try again." });
  }

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">Create your account</h1>
        <p className="mt-2 text-sm text-muted">Open a free demo account in two quick steps.</p>
      </header>

      {/* Step indicator */}
      <div className="mb-7 flex items-center gap-3" aria-hidden="true">
        {["Your details", "Secure it"].map((label, i) => (
          <div key={label} className="flex flex-1 items-center gap-3">
            <div className="flex items-center gap-2">
              <span
                className={
                  "grid h-7 w-7 place-items-center rounded-full text-xs font-bold transition-colors " +
                  (i <= step ? "bg-brand text-white" : "bg-elevated text-faint ring-1 ring-inset ring-line-strong/15")
                }
              >
                {i < step ? <Icon.Check size={14} /> : i + 1}
              </span>
              <span className={"text-xs font-medium " + (i <= step ? "text-ink" : "text-faint")}>{label}</span>
            </div>
            {i === 0 ? <span className="h-px flex-1 bg-line-strong/15" /> : null}
          </div>
        ))}
      </div>

      {errors.form ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-loss/25 bg-loss/5 p-3.5 text-sm text-loss" role="alert">
          <Icon.Alert size={17} className="mt-0.5 shrink-0" />
          <span>{errors.form}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate>
        <AnimatePresence mode="wait" initial={false}>
          {step === 0 ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="First name" error={errors.firstName}>
                  {(id, d) => (
                    <Input id={id} aria-describedby={d} autoComplete="given-name" value={values.firstName} onChange={(e) => set("firstName", e.target.value)} placeholder="Amara" invalid={!!errors.firstName} autoFocus />
                  )}
                </Field>
                <Field label="Last name" error={errors.lastName}>
                  {(id, d) => (
                    <Input id={id} aria-describedby={d} autoComplete="family-name" value={values.lastName} onChange={(e) => set("lastName", e.target.value)} placeholder="Okafor" invalid={!!errors.lastName} />
                  )}
                </Field>
              </div>

              <Field label="Username" error={errors.username}>
                {(id, d) => (
                  <Input id={id} aria-describedby={d} autoComplete="username" value={values.username} onChange={(e) => set("username", e.target.value)} placeholder="amara" invalid={!!errors.username} />
                )}
              </Field>

              <Field label="Email" error={errors.email}>
                {(id, d) => (
                  <Input id={id} aria-describedby={d} type="email" autoComplete="email" value={values.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" invalid={!!errors.email} />
                )}
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Phone" hint="Optional">
                  {(id, d) => (
                    <Input id={id} aria-describedby={d} type="tel" autoComplete="tel" value={values.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+1 (555) 000-0000" />
                  )}
                </Field>
                <Field label="Country" error={errors.country}>
                  {(id, d) => (
                    <Select id={id} aria-describedby={d} value={values.country} onChange={(e) => set("country", e.target.value)} invalid={!!errors.country}>
                      <option value="" disabled>Select country</option>
                      {COUNTRIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </Select>
                  )}
                </Field>
              </div>

              <Button type="button" fullWidth size="lg" onClick={next} className="mt-2">
                Continue
                <Icon.ArrowRight size={18} />
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <Field label="Password" error={errors.password}>
                {(id, d) => (
                  <PasswordInput id={id} aria-describedby={d} autoComplete="new-password" value={values.password} onChange={(e) => set("password", e.target.value)} placeholder="Create a strong password" invalid={!!errors.password} autoFocus />
                )}
              </Field>
              <PasswordMeter value={values.password} className="-mt-1" />

              <Field label="Confirm password" error={errors.confirm}>
                {(id, d) => (
                  <PasswordInput id={id} aria-describedby={d} autoComplete="new-password" value={values.confirm} onChange={(e) => set("confirm", e.target.value)} placeholder="Re-enter your password" invalid={!!errors.confirm} />
                )}
              </Field>

              <div>
                <label className="flex cursor-pointer items-start gap-2.5 text-sm text-muted">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => { setAgreed(e.target.checked); if (errors.terms) setErrors((x) => ({ ...x, terms: undefined })); }}
                    className="focus-ring mt-0.5 h-4 w-4 shrink-0 rounded border-line-strong/30 bg-overlay accent-brand"
                  />
                  <span>
                    I agree to the{" "}
                    <Link href="/terms" className="font-medium text-brand-soft hover:underline">Terms of Service</Link>,{" "}
                    <Link href="/privacy" className="font-medium text-brand-soft hover:underline">Privacy Policy</Link>, and{" "}
                    <Link href="/risk-disclosure" className="font-medium text-brand-soft hover:underline">Risk Disclosure</Link>.
                  </span>
                </label>
                {errors.terms ? <p className="mt-1.5 text-xs text-loss" role="alert">{errors.terms}</p> : null}
              </div>

              <div className="flex gap-3 pt-1">
                <Button type="button" variant="secondary" size="lg" onClick={() => setStep(0)} className="shrink-0">
                  <Icon.ChevronRight size={18} className="rotate-180" />
                  Back
                </Button>
                <Button type="submit" fullWidth size="lg" loading={submitting}>
                  {submitting ? "Creating…" : "Create account"}
                  {!submitting ? <Icon.ArrowRight size={18} /> : null}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="focus-ring rounded font-semibold text-brand-soft hover:text-brand">
          Sign in
        </Link>
      </p>
    </div>
  );
}
