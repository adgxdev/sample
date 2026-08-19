"use client";

import { cn } from "@/lib/cn";

/** Deterministic initials avatar — no external image, no invented photo. */
export function Avatar({
  firstName,
  lastName,
  size = 36,
  className,
}: {
  firstName: string;
  lastName?: string;
  size?: number;
  className?: string;
}) {
  const initials = `${firstName.charAt(0)}${lastName?.charAt(0) ?? ""}`.toUpperCase();
  return (
    <span
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand via-brand-violet to-brand-teal font-semibold text-white ring-1 ring-inset ring-white/15",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
