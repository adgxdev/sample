import { cn } from "@/lib/cn";

/**
 * Standard heading block for dashboard pages — a title, optional description,
 * and an actions slot on the right. Keeps every tool page visually consistent.
 */
export function PageHeading({
  title,
  description,
  actions,
  className,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="min-w-0">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{title}</h2>
        {description ? <p className="mt-1.5 max-w-2xl text-sm text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
