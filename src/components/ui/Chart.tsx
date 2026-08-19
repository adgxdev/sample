"use client";

import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";

/**
 * Hand-built SVG area/line chart (PRD §53 portfolio visualization). No charting
 * dependency — keeps the bundle light and gives us full control over the
 * animated draw-in, gradient fill, and crosshair. Purely presents the `data`
 * it's given; it never fabricates points.
 */

export interface ChartPoint {
  /** x label (date/time) shown in the tooltip */
  label: string;
  value: number;
}

function buildPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return "";
  if (points.length === 1) {
    const p = points[0];
    return `M ${p.x} ${p.y} L ${p.x} ${p.y}`;
  }
  // Smooth Catmull-Rom → cubic Bézier for an organic line.
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : points.length - 1];
    const t = 0.16;
    const c1x = p1.x + (p2.x - p0.x) * t;
    const c1y = p1.y + (p2.y - p0.y) * t;
    const c2x = p2.x - (p3.x - p1.x) * t;
    const c2y = p2.y - (p3.y - p1.y) * t;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export function AreaChart({
  data,
  height = 260,
  className,
  tone = "auto",
  showAxis = true,
  formatValue = (n) => n.toLocaleString(),
  animate = true,
  id = "area",
}: {
  data: ChartPoint[];
  height?: number;
  className?: string;
  /** auto = green if last ≥ first, else red */
  tone?: "auto" | "brand" | "gain" | "loss";
  showAxis?: boolean;
  formatValue?: (n: number) => string;
  animate?: boolean;
  id?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const W = 720;
  const H = height;
  const padY = 16;

  const { pts, path, area, min, max, first, last } = useMemo(() => {
    const values = data.map((d) => d.value);
    const lo = Math.min(...values);
    const hi = Math.max(...values);
    const span = hi - lo || 1;
    const stepX = data.length > 1 ? W / (data.length - 1) : W;
    const pts = data.map((d, i) => ({
      x: data.length > 1 ? i * stepX : W / 2,
      y: padY + (1 - (d.value - lo) / span) * (H - padY * 2),
    }));
    const path = buildPath(pts);
    const area = pts.length
      ? `${path} L ${pts[pts.length - 1].x} ${H} L ${pts[0].x} ${H} Z`
      : "";
    return { pts, path, area, min: lo, max: hi, first: values[0] ?? 0, last: values[values.length - 1] ?? 0 };
  }, [data, H]);

  const resolvedTone = tone === "auto" ? (last >= first ? "gain" : "loss") : tone;
  const stroke =
    resolvedTone === "gain"
      ? "rgb(var(--c-gain))"
      : resolvedTone === "loss"
        ? "rgb(var(--c-loss))"
        : "rgb(var(--c-brand))";

  const onMove = (e: React.MouseEvent) => {
    if (!wrapRef.current || data.length === 0) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    const idx = Math.round(ratio * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, idx)));
  };

  if (data.length === 0) {
    return (
      <div
        className={cn("grid place-items-center rounded-xl border border-dashed border-line-strong/15 text-sm text-faint", className)}
        style={{ height }}
      >
        No data to display yet.
      </div>
    );
  }

  const active = hover != null ? pts[hover] : null;
  const activeData = hover != null ? data[hover] : null;
  const shouldAnimate = animate && !reduced;

  return (
    <figure className={cn("relative select-none", className)}>
      <div
        ref={wrapRef}
        className="relative"
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
        role="img"
        aria-label={`Line chart from ${formatValue(first)} to ${formatValue(last)}`}
      >
        <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="overflow-visible">
          <defs>
            <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
              <stop offset="60%" stopColor={stroke} stopOpacity="0.06" />
              <stop offset="100%" stopColor={stroke} stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${id}-line`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={stroke} stopOpacity="0.55" />
              <stop offset="50%" stopColor={stroke} />
              <stop offset="100%" stopColor={stroke} stopOpacity="0.85" />
            </linearGradient>
          </defs>

          {showAxis
            ? [0.25, 0.5, 0.75].map((f) => (
                <line
                  key={f}
                  x1={0}
                  x2={W}
                  y1={padY + f * (H - padY * 2)}
                  y2={padY + f * (H - padY * 2)}
                  stroke="rgb(var(--c-line-strong))"
                  strokeOpacity="0.08"
                  strokeDasharray="4 6"
                />
              ))
            : null}

          {/* area fill */}
          <motion.path
            d={area}
            fill={`url(#${id}-fill)`}
            initial={shouldAnimate ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          />

          {/* the line, drawn in */}
          <motion.path
            d={path}
            fill="none"
            stroke={`url(#${id}-line)`}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={shouldAnimate ? { pathLength: 0 } : false}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
            vectorEffect="non-scaling-stroke"
          />

          {/* crosshair */}
          {active ? (
            <g>
              <line x1={active.x} x2={active.x} y1={0} y2={H} stroke={stroke} strokeOpacity="0.35" strokeDasharray="3 4" />
              <circle cx={active.x} cy={active.y} r="9" fill={stroke} fillOpacity="0.15" />
              <circle cx={active.x} cy={active.y} r="4" fill={stroke} stroke="rgb(var(--c-surface))" strokeWidth="2" />
            </g>
          ) : null}
        </svg>

        {/* floating tooltip */}
        {activeData && active ? (
          <div
            className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-lg border border-line-strong/15 bg-overlay px-2.5 py-1.5 text-center shadow-xl"
            style={{ left: `${(active.x / W) * 100}%` }}
          >
            <div className="tabular text-sm font-semibold text-ink">{formatValue(activeData.value)}</div>
            <div className="text-[11px] text-faint">{activeData.label}</div>
          </div>
        ) : null}
      </div>

      {showAxis ? (
        <figcaption className="mt-2 flex justify-between text-[11px] text-faint">
          <span>{data[0]?.label}</span>
          <span className="tabular">
            Range {formatValue(min)} – {formatValue(max)}
          </span>
          <span>{data[data.length - 1]?.label}</span>
        </figcaption>
      ) : null}
    </figure>
  );
}

/**
 * Compact sparkline — no axis, no interaction. Used in market rows and stat
 * cards. Renders a tiny area under a 1.5px line.
 */
export function Sparkline({
  data,
  width = 96,
  height = 32,
  tone = "auto",
  className,
  id = "spark",
}: {
  data: number[];
  width?: number;
  height?: number;
  tone?: "auto" | "gain" | "loss" | "brand";
  className?: string;
  id?: string;
}) {
  const { path, area, stroke } = useMemo(() => {
    if (data.length === 0) return { path: "", area: "", stroke: "rgb(var(--c-brand))" };
    const lo = Math.min(...data);
    const hi = Math.max(...data);
    const span = hi - lo || 1;
    const stepX = data.length > 1 ? width / (data.length - 1) : width;
    const pts = data.map((v, i) => ({
      x: i * stepX,
      y: 3 + (1 - (v - lo) / span) * (height - 6),
    }));
    const path = buildPath(pts);
    const area = `${path} L ${pts[pts.length - 1].x} ${height} L ${pts[0].x} ${height} Z`;
    const up = data[data.length - 1] >= data[0];
    const stroke =
      tone === "auto"
        ? up
          ? "rgb(var(--c-gain))"
          : "rgb(var(--c-loss))"
        : tone === "gain"
          ? "rgb(var(--c-gain))"
          : tone === "loss"
            ? "rgb(var(--c-loss))"
            : "rgb(var(--c-brand))";
    return { path, area, stroke };
  }, [data, width, height, tone]);

  if (data.length === 0) return null;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={cn("overflow-visible", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.25" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id}-f)`} />
      <path d={path} fill="none" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Donut/allocation chart for portfolio composition. */
export function DonutChart({
  segments,
  size = 180,
  stroke = 22,
  className,
}: {
  segments: { label: string; value: number; color: string }[];
  size?: number;
  stroke?: number;
  className?: string;
}) {
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={cn("-rotate-90", className)} role="img" aria-label="Allocation breakdown">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--c-elevated))" strokeWidth={stroke} />
      {segments.map((seg, i) => {
        const frac = seg.value / total;
        const dash = frac * c;
        const el = (
          <motion.circle
            key={seg.label}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={seg.color}
            strokeWidth={stroke}
            strokeLinecap="butt"
            strokeDasharray={`${dash} ${c - dash}`}
            strokeDashoffset={-offset}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
          />
        );
        offset += dash;
        return el;
      })}
    </svg>
  );
}
