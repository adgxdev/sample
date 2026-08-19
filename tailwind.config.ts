import type { Config } from "tailwindcss";

/**
 * Meridian design system — Tailwind theme.
 * Colors are driven by CSS variables (see globals.css) so the same tokens
 * power both dark (default) and light themes. Do not hard-code brand hex
 * values in components; use these semantic tokens.
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Surfaces
        // NOTE: named `canvas`, not `base`. A color token named `base` collides
        // with Tailwind's built-in `text-base` font-size utility, which made
        // `text-base` also emit `color: var(--c-base)` — painting text in the
        // page background color. Keep the CSS var name (--c-base) unchanged.
        canvas: "rgb(var(--c-base) / <alpha-value>)",
        surface: "rgb(var(--c-surface) / <alpha-value>)",
        elevated: "rgb(var(--c-elevated) / <alpha-value>)",
        overlay: "rgb(var(--c-overlay) / <alpha-value>)",
        // Text
        ink: "rgb(var(--c-ink) / <alpha-value>)",
        muted: "rgb(var(--c-muted) / <alpha-value>)",
        faint: "rgb(var(--c-faint) / <alpha-value>)",
        // Lines
        line: "rgb(var(--c-line) / <alpha-value>)",
        "line-strong": "rgb(var(--c-line-strong) / <alpha-value>)",
        // Brand — indigo → violet aurora
        brand: {
          DEFAULT: "rgb(var(--c-brand) / <alpha-value>)",
          soft: "rgb(var(--c-brand-soft) / <alpha-value>)",
          violet: "rgb(var(--c-brand-violet) / <alpha-value>)",
          teal: "rgb(var(--c-brand-teal) / <alpha-value>)",
        },
        // Financial semantics
        gain: "rgb(var(--c-gain) / <alpha-value>)",
        loss: "rgb(var(--c-loss) / <alpha-value>)",
        pending: "rgb(var(--c-pending) / <alpha-value>)",
        info: "rgb(var(--c-info) / <alpha-value>)",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgb(0 0 0 / 0.06), 0 8px 24px -12px rgb(0 0 0 / 0.25)",
        lift: "0 24px 60px -24px rgb(0 0 0 / 0.55)",
        glow: "0 0 0 1px rgb(var(--c-brand) / 0.35), 0 12px 40px -12px rgb(var(--c-brand) / 0.45)",
      },
      backgroundImage: {
        aurora:
          "linear-gradient(120deg, rgb(var(--c-brand-teal)) 0%, rgb(var(--c-brand)) 45%, rgb(var(--c-brand-violet)) 100%)",
        "grid-faint":
          "linear-gradient(rgb(var(--c-line) / 0.6) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--c-line) / 0.6) 1px, transparent 1px)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "ticker-scroll": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "70%": { transform: "scale(1.6)", opacity: "0" },
          "100%": { opacity: "0" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.22,1,0.36,1) both",
        shimmer: "shimmer 1.8s infinite",
        ticker: "ticker-scroll 40s linear infinite",
        "pulse-ring": "pulse-ring 2.4s cubic-bezier(0.22,1,0.36,1) infinite",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
