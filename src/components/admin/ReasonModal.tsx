"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Field, Textarea } from "@/components/ui/Input";

/**
 * A confirm dialog that collects a required reason (for rejections, adjustments
 * with notes, etc.). Kept generic so withdrawals, deposits, and account actions
 * can all reuse the same accessible flow. Returns the reason via `onConfirm`.
 */
export function ReasonModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  label = "Reason",
  placeholder = "Add a short reason for the audit log…",
  confirmLabel = "Confirm",
  confirmVariant = "danger",
  required = true,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  title: string;
  description?: string;
  label?: string;
  placeholder?: string;
  confirmLabel?: string;
  confirmVariant?: "danger" | "primary" | "success";
  required?: boolean;
}) {
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);
  const invalid = required && touched && reason.trim().length === 0;

  function close() {
    setReason("");
    setTouched(false);
    onClose();
  }

  function confirm() {
    setTouched(true);
    if (required && reason.trim().length === 0) return;
    onConfirm(reason.trim());
    setReason("");
    setTouched(false);
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={title}
      description={description}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button variant={confirmVariant} onClick={confirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <Field label={label} error={invalid ? "Please provide a reason." : undefined}>
        {(id, describedBy) => (
          <Textarea
            id={id}
            aria-describedby={describedBy}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            onBlur={() => setTouched(true)}
            placeholder={placeholder}
            invalid={invalid}
            autoFocus
          />
        )}
      </Field>
    </Modal>
  );
}
