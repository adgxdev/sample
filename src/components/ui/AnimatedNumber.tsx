"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";

/**
 * Count-up animation for financial figures (PRD §53 "numbers that animate into
 * place"). Purely presentational — the `value` prop is always the source of
 * truth, so a reduced-motion user or a failed frame still lands on the exact
 * number. Never used to imply a value the backend didn't provide.
 */
export function AnimatedNumber({
  value,
  format = (n) => n.toLocaleString(),
  duration = 900,
  className,
  startOnView = true,
}: {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  className?: string;
  startOnView?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduced = usePrefersReducedMotion();
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  const frame = useRef<number>();

  const active = startOnView ? inView : true;

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      fromRef.current = value;
      return;
    }
    if (!active) return;

    const from = fromRef.current;
    const to = value;
    if (from === to) {
      setDisplay(to);
      return;
    }
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // easeOutExpo — decelerates into the final figure
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(from + (to - from) * eased);
      if (t < 1) {
        frame.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
      }
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [value, duration, active, reduced]);

  return (
    <span ref={ref} className={className}>
      {format(display)}
    </span>
  );
}
