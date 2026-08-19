import { cn } from "@/lib/cn";

/**
 * Empty state (PRD §55). Every list/table that can be empty renders this
 * instead of a blank void — with an icon, a plain explanation, and (usually)
 * a next action. Distinct from an *error* state.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  compact = false,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong/20 text-center",
        compact ? "px-5 py-8" : "px-6 py-14",
        className,
      )}
    >
      {icon ? (
        <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-elevated text-muted ring-1 ring-inset ring-line-strong/12">
          {icon}
        </div>
      ) : null}
      <p className="font-display text-base font-semibold text-ink">{title}</p>
      {description ? <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

/**
 * Error state — visually distinct from empty (uses loss hue) and offers a
 * retry affordance. Used by data surfaces when a fetch fails.
 */
export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this right now. Please try again.",
  onRetry,
  className,
  compact = false,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-loss/20 bg-loss/[0.03] text-center",
        compact ? "px-5 py-8" : "px-6 py-14",
        className,
      )}
      role="alert"
    >
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-loss/10 text-loss">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          <path d="M12 9v4M12 17h.01" />
        </svg>
      </div>
      <p className="font-display text-base font-semibold text-ink">{title}</p>
      <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p>
      {onRetry ? (
        <button
          onClick={onRetry}
          className="focus-ring mt-5 inline-flex items-center gap-2 rounded-lg border border-line-strong/25 px-4 py-2 text-sm font-medium text-ink hover:border-brand/60 hover:bg-brand/5"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          Try again
        </button>
      ) : null}
    </div>
  );
}
