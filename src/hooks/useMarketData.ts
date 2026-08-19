"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MarketAsset } from "@/types";
import { MARKET_FALLBACK } from "@/data/market";

interface MarketState {
  assets: MarketAsset[];
  live: boolean;
  loading: boolean;
  error: string | null;
  fetchedAt: string | null;
}

/**
 * Fetches market data from our own /api/market route (PRD §63) with graceful
 * fallback and a light polling refresh. Falls back to the static set (clearly
 * flagged live:false) if the request fails, so the UI never shows a blank ticker.
 */
export function useMarketData(pollMs = 60_000) {
  const [state, setState] = useState<MarketState>({
    assets: MARKET_FALLBACK.map((m) => ({ ...m, live: false })),
    live: false,
    loading: true,
    error: null,
    fetchedAt: null,
  });
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/market", { cache: "no-store" });
      if (!res.ok) throw new Error("Market request failed");
      const json = await res.json();
      if (json.ok) {
        setState({
          assets: json.data as MarketAsset[],
          live: !!json.live,
          loading: false,
          error: null,
          fetchedAt: json.fetchedAt ?? null,
        });
        return;
      }
      throw new Error(json.error || "Market request failed");
    } catch (err) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : "Unable to load market data.",
      }));
    }
  }, []);

  useEffect(() => {
    load();
    if (pollMs > 0) {
      timer.current = setInterval(load, pollMs);
      return () => {
        if (timer.current) clearInterval(timer.current);
      };
    }
  }, [load, pollMs]);

  return { ...state, refresh: load };
}
