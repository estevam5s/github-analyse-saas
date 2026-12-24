import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap { const b = "https://github-analyse-saas.vercel.app"; const n = new Date(); return ["", "/termos", "/privacidade"].map((p) => ({ url: b + p, lastModified: n, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.5 })); }
