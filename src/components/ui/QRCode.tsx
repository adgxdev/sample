"use client";

import { useMemo } from "react";
import { encodeQR, type EcLevel } from "@/lib/qr";
import { cn } from "@/lib/cn";

/**
 * Renders a deposit address (or any string) as a real, scannable QR code using
 * our dependency-free encoder. Drawn as a single crisp SVG path so it stays
 * sharp at any size. A quiet zone (margin) is included per spec.
 */
export function QRCode({
  value,
  size = 176,
  ecLevel = "M",
  className,
  margin = 4,
}: {
  value: string;
  size?: number;
  ecLevel?: EcLevel;
  className?: string;
  /** quiet-zone width in modules (spec minimum is 4) */
  margin?: number;
}) {
  const built = useMemo(() => {
    try {
      const matrix = encodeQR(value, { ecLevel });
      const count = matrix.length;
      let d = "";
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (matrix[r][c]) d += `M${c + margin} ${r + margin}h1v1h-1z`;
        }
      }
      return { path: d, total: count + margin * 2, error: null as string | null };
    } catch (e) {
      return { path: "", total: 0, error: e instanceof Error ? e.message : "QR error" };
    }
  }, [value, ecLevel, margin]);

  if (built.error) {
    return (
      <div
        className={cn("grid place-items-center rounded-xl bg-elevated text-center text-xs text-faint", className)}
        style={{ width: size, height: size }}
      >
        Unable to render code
      </div>
    );
  }

  return (
    <div
      className={cn("inline-block rounded-xl bg-white p-0 shadow-sm ring-1 ring-black/5", className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${built.total} ${built.total}`}
        shapeRendering="crispEdges"
        role="img"
        aria-label="QR code for the deposit address"
      >
        <rect width={built.total} height={built.total} fill="#ffffff" rx="1.2" />
        <path d={built.path} fill="#0a0a0a" />
      </svg>
    </div>
  );
}
