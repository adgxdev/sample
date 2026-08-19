"use client";

import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";

/**
 * The signature hero artwork: an animated "meridian" growth arc rising across a
 * constellation of market nodes, with a live gradient sweep and gently drifting
 * particles. Entirely hand-built SVG (PRD §53 animated SVGs). All motion is
 * gated on prefers-reduced-motion.
 */
export function HeroArc() {
  const reduced = usePrefersReducedMotion();

  // The growth line the whole brand is built around.
  const linePath = "M 40 300 C 130 300, 150 210, 230 195 S 360 150, 430 120 S 560 60, 660 40";
  // Nodes sit on / near the line — market moments.
  const nodes = [
    { x: 40, y: 300, r: 4, delay: 0.2 },
    { x: 230, y: 195, r: 5, delay: 0.8 },
    { x: 430, y: 120, r: 5, delay: 1.15 },
    { x: 560, y: 78, r: 4, delay: 1.4 },
    { x: 660, y: 40, r: 7, delay: 1.7 },
  ];

  return (
    <div className="relative w-full">
      <svg
        viewBox="0 0 720 360"
        className="w-full"
        role="img"
        aria-label="An upward portfolio growth curve rising across market data points"
      >
        <defs>
          <linearGradient id="hero-line" x1="0" y1="360" x2="720" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgb(var(--c-brand-teal))" />
            <stop offset="50%" stopColor="rgb(var(--c-brand))" />
            <stop offset="100%" stopColor="rgb(var(--c-brand-violet))" />
          </linearGradient>
          <linearGradient id="hero-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(var(--c-brand))" stopOpacity="0.22" />
            <stop offset="100%" stopColor="rgb(var(--c-brand))" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="hero-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="rgb(var(--c-brand-violet))" stopOpacity="0.5" />
            <stop offset="100%" stopColor="rgb(var(--c-brand-violet))" stopOpacity="0" />
          </radialGradient>
          <filter id="hero-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {/* faint grid */}
        {[80, 140, 200, 260, 320].map((y) => (
          <line key={y} x1="20" x2="700" y1={y} y2={y} stroke="rgb(var(--c-line-strong))" strokeOpacity="0.06" />
        ))}
        {[160, 300, 440, 580].map((x) => (
          <line key={x} x1={x} x2={x} y1="30" y2="330" stroke="rgb(var(--c-line-strong))" strokeOpacity="0.05" />
        ))}

        {/* area under the curve */}
        <motion.path
          d={`${linePath} L 660 330 L 40 330 Z`}
          fill="url(#hero-fill)"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
        />

        {/* glow that trails the tip */}
        <circle cx="660" cy="40" r="60" fill="url(#hero-glow)" filter="url(#hero-blur)" />

        {/* the line, drawn in */}
        <motion.path
          d={linePath}
          fill="none"
          stroke="url(#hero-line)"
          strokeWidth="3.5"
          strokeLinecap="round"
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* traveling highlight dot */}
        {!reduced ? (
          <motion.circle r="4.5" fill="#fff">
            <animateMotion dur="4s" repeatCount="indefinite" path={linePath} rotate="auto" />
            <animate attributeName="opacity" values="0;1;1;0" dur="4s" repeatCount="indefinite" />
          </motion.circle>
        ) : null}

        {/* market nodes */}
        {nodes.map((n, i) => (
          <g key={i}>
            <motion.circle
              cx={n.x}
              cy={n.y}
              r={n.r + 6}
              fill="rgb(var(--c-brand))"
              initial={reduced ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: [0.8, 1.15, 0.8], opacity: [0.25, 0.08, 0.25] }}
              transition={reduced ? undefined : { duration: 3, repeat: Infinity, delay: n.delay }}
              style={{ transformOrigin: `${n.x}px ${n.y}px` }}
            />
            <motion.circle
              cx={n.x}
              cy={n.y}
              r={n.r}
              fill="rgb(var(--c-base))"
              stroke="url(#hero-line)"
              strokeWidth="2.5"
              initial={reduced ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: reduced ? 0 : n.delay }}
            />
          </g>
        ))}

        {/* drifting particles */}
        {!reduced
          ? [
              { x: 120, y: 90, d: 6 },
              { x: 300, y: 70, d: 8 },
              { x: 520, y: 200, d: 7 },
              { x: 610, y: 150, d: 9 },
              { x: 200, y: 260, d: 5 },
            ].map((p, i) => (
              <motion.circle
                key={i}
                cx={p.x}
                cy={p.y}
                r="2"
                fill="rgb(var(--c-brand-teal))"
                initial={{ opacity: 0 }}
                animate={{ y: [0, -12, 0], opacity: [0, 0.7, 0] }}
                transition={{ duration: p.d, repeat: Infinity, delay: i * 0.6, ease: "easeInOut" }}
              />
            ))
          : null}
      </svg>
    </div>
  );
}
