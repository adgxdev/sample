"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/context/ThemeContext";
import { Icon } from "@/components/icons/Icon";

/**
 * Theme-aware wrapper around TradingView's free embeddable widgets (PRD §63 —
 * market data is informational, sourced from a third party, never presented as
 * Meridian's own performance).
 *
 * TradingView widgets render by appending a loader <script> whose text content
 * is the widget config; the loader then injects an <iframe> into the adjacent
 * container. We:
 *   - rebuild the widget whenever the Meridian theme flips (colorTheme prop),
 *   - show a branded skeleton until the iframe mounts,
 *   - fall back to a graceful message if the third-party script is blocked or
 *     slow (offline, ad-blockers, strict networks) so the section never breaks,
 *   - clean up fully on unmount / re-run to stay React-Strict-Mode safe.
 *
 * The widgets load an external script from s3.tradingview.com, so they only
 * render in a real browser with network access — not in a headless sandbox.
 */

const TV_BASE = "https://s3.tradingview.com/external-embedding/embed-widget-";

export interface TradingViewWidgetProps {
  /** Widget slug, e.g. "stock-heatmap", "crypto-coins-heatmap". */
  widget: string;
  /** Widget-specific config. `colorTheme`, `width`, `height`, `isTransparent` are injected. */
  config: Record<string, unknown>;
  /** Rendered height of the widget viewport. */
  height?: number;
  /** Accessible label describing what the chart shows. */
  title: string;
  className?: string;
}

export function TradingViewWidget({
  widget,
  config,
  height = 460,
  title,
  className,
}: TradingViewWidgetProps) {
  const { theme } = useTheme();
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    setStatus("loading");
    // Fresh container structure on every (re)build.
    host.innerHTML = "";
    const container = document.createElement("div");
    container.className = "tradingview-widget-container h-full w-full";
    const widgetSlot = document.createElement("div");
    widgetSlot.className = "tradingview-widget-container__widget h-full w-full";
    container.appendChild(widgetSlot);

    const script = document.createElement("script");
    script.type = "text/javascript";
    script.async = true;
    script.src = `${TV_BASE}${widget}.js`;
    script.innerHTML = JSON.stringify({
      width: "100%",
      height: "100%",
      isTransparent: true,
      colorTheme: theme,
      ...config,
    });
    container.appendChild(script);
    host.appendChild(container);

    // Detect the injected iframe to clear the skeleton.
    let settled = false;
    const markReady = () => {
      if (settled) return;
      settled = true;
      setStatus("ready");
    };

    const observer = new MutationObserver(() => {
      if (host.querySelector("iframe")) markReady();
    });
    observer.observe(host, { childList: true, subtree: true });
    if (host.querySelector("iframe")) markReady();

    // If the third-party script never loads (blocked / offline), surface a
    // graceful fallback rather than an endless skeleton.
    const failTimer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        setStatus((s) => (s === "ready" ? s : "error"));
      }
    }, 9000);
    script.addEventListener("error", () => {
      if (!settled) {
        settled = true;
        setStatus("error");
      }
    });

    return () => {
      observer.disconnect();
      window.clearTimeout(failTimer);
      host.innerHTML = "";
    };
    // Re-inject on theme change so the widget matches Meridian's dark/light mode.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [widget, theme, JSON.stringify(config)]);

  return (
    <div className={className} style={{ height }}>
      <div className="relative h-full w-full overflow-hidden rounded-xl">
        {/* The live widget host */}
        <div
          ref={hostRef}
          role="img"
          aria-label={title}
          className="h-full w-full [&_iframe]:!h-full [&_iframe]:!w-full"
        />

        {/* Skeleton while the third-party script boots */}
        {status === "loading" ? (
          <div className="skeleton absolute inset-0 grid place-items-center rounded-xl">
            <div className="flex flex-col items-center gap-3 text-sm text-faint">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
              Loading live market data…
            </div>
          </div>
        ) : null}

        {/* Graceful fallback if the embed can't load */}
        {status === "error" ? (
          <div className="absolute inset-0 grid place-items-center rounded-xl bg-elevated/40 p-6 text-center">
            <div className="max-w-xs">
              <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl border border-line-strong/15 bg-surface text-brand-soft">
                <Icon.Chart size={20} />
              </div>
              <p className="text-sm font-medium text-ink">Live chart unavailable right now</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Market data is provided by TradingView and may be blocked by your network or an
                extension. It will appear once the connection is restored.
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
