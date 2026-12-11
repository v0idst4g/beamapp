import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

/** The public pages. Add a route here when a new marketing page ships. */
const routes: { path: string; priority: number }[] = [
  { path: "", priority: 1 },
  { path: "/features", priority: 0.8 },
  { path: "/pricing", priority: 0.8 },
  { path: "/faq", priority: 0.6 },
  { path: "/help", priority: 0.6 },
  { path: "/changelog", priority: 0.4 },
  { path: "/contact", priority: 0.4 },
  { path: "/security", priority: 0.4 },
  { path: "/terms", priority: 0.2 },
  { path: "/privacy", priority: 0.2 },
  { path: "/cookies", priority: 0.2 },
  { path: "/refunds", priority: 0.2 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "monthly",
    priority,
  }));
}
