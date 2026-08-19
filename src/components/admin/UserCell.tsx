"use client";

import Link from "next/link";
import { Avatar } from "@/components/dashboard/Avatar";
import type { UserProfile } from "@/types";

/**
 * Compact user identity cell used across the operations tables — avatar,
 * name, and a secondary line. Links through to the user detail view so an
 * operator can jump from any queue to the full account.
 */
export function UserCell({
  user,
  secondary,
  href,
}: {
  user: UserProfile;
  secondary?: string;
  href?: string;
}) {
  const inner = (
    <span className="flex min-w-0 items-center gap-2.5">
      <Avatar firstName={user.firstName} lastName={user.lastName} size={34} />
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium text-ink">
          {user.firstName} {user.lastName}
        </span>
        <span className="block truncate text-xs text-faint">{secondary ?? user.email}</span>
      </span>
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="focus-ring inline-flex rounded-lg hover:opacity-80" onClick={(e) => e.stopPropagation()}>
        {inner}
      </Link>
    );
  }
  return inner;
}
