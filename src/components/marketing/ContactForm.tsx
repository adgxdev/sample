"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Field, Input, Textarea, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/icons/Icon";
import { useToast } from "@/context/ToastContext";
import { isEmail } from "@/lib/validate";

type Errors = Partial<Record<"name" | "email" | "topic" | "message", string>>;

const TOPICS = ["General question", "Account & verification", "Deposits & withdrawals", "Investments", "Security", "Something else"];

/**
 * Contact form. Client-side validation with clear per-field errors, a loading
 * state, and a success acknowledgement. No backend in the demo — submission is
 * simulated (no data leaves the browser), and we say so.
 */
export function ContactForm() {
  const { success } = useToast();
  const [values, setValues] = useState({ name: "", email: "", topic: TOPICS[0], message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  function set<K extends keyof typeof values>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key as keyof Errors]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(): boolean {
    const next: Errors = {};
    if (values.name.trim().length < 2) next.name = "Please enter your name.";
    if (!isEmail(values.email)) next.email = "Enter a valid email address.";
    if (values.message.trim().length < 10) next.message = "Please add a little more detail (at least 10 characters).";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    // Simulated submission — nothing is sent anywhere in the demo build.
    await new Promise((r) => setTimeout(r, 900));
    setSubmitting(false);
    setDone(true);
    success("Message sent", "This is a demo — your message was not actually transmitted.");
  }

  return (
    <div className="card p-6 sm:p-8">
      <AnimatePresence mode="wait">
        {done ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-8 text-center"
          >
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gain/10 text-gain">
              <Icon.CheckCircle size={30} />
            </div>
            <h2 className="mt-5 font-display text-xl font-semibold text-ink">Thanks — we&apos;ve got it</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
              In a production build our team would reply by email within one business day. This is a demo, so nothing was
              actually sent.
            </p>
            <Button variant="outline" className="mt-6" onClick={() => { setDone(false); setValues({ name: "", email: "", topic: TOPICS[0], message: "" }); }}>
              Send another message
            </Button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Name" error={errors.name}>
                {(id, describedBy) => (
                  <Input id={id} aria-describedby={describedBy} value={values.name} onChange={(e) => set("name", e.target.value)} placeholder="Your name" autoComplete="name" invalid={!!errors.name} />
                )}
              </Field>
              <Field label="Email" error={errors.email}>
                {(id, describedBy) => (
                  <Input id={id} aria-describedby={describedBy} type="email" value={values.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" autoComplete="email" invalid={!!errors.email} />
                )}
              </Field>
            </div>

            <Field label="Topic">
              {(id, describedBy) => (
                <Select id={id} aria-describedby={describedBy} value={values.topic} onChange={(e) => set("topic", e.target.value)}>
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </Select>
              )}
            </Field>

            <Field label="Message" error={errors.message} hint="Tell us how we can help.">
              {(id, describedBy) => (
                <Textarea id={id} aria-describedby={describedBy} rows={5} value={values.message} onChange={(e) => set("message", e.target.value)} placeholder="What's on your mind?" invalid={!!errors.message} />
              )}
            </Field>

            <div className="flex items-center justify-between gap-4 pt-1">
              <p className="text-xs text-faint">We typically reply within one business day.</p>
              <Button type="submit" loading={submitting}>
                {submitting ? "Sending…" : "Send message"}
                {!submitting ? <Icon.ArrowRight size={16} /> : null}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
