import { cn } from "@/lib/cn";

/** Loading placeholders (PRD §55 — every async surface shows a skeleton, not a spinner-only void). */

export function Skeleton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={cn("skeleton rounded-md", className)} style={style} aria-hidden="true" />;
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("space-y-2", className)} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className="h-3.5" style={i === lines - 1 ? { width: "70%" } : undefined} />
      ))}
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn("card p-5 sm:p-6", className)} aria-hidden="true">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="mt-4 h-8 w-1/2" />
      <div className="mt-5 space-y-2">
        <Skeleton className="h-3" />
        <Skeleton className="h-3 w-4/5" />
      </div>
    </div>
  );
}
