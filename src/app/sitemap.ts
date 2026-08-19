import type { MetadataRoute } from "next";

const BASE = "https://meridian.finance";

/** Public pages sitemap (PRD §69). */
export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/about",
    "/investment",
    "/plans",
    "/markets",
    "/faq",
    "/contact",
    "/security",
    "/terms",
    "/privacy",
    "/risk-disclosure",
    "/login",
    "/register",
  ];
  const now = new Date();
  return routes.map((path) => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency: path === "" || path === "/markets" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}
