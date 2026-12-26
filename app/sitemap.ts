import type { MetadataRoute } from "next";
import { LEGAL } from "@/lib/legal";
export default function sitemap(): MetadataRoute.Sitemap { const b = "https://gitanalytica.sysresearch.com.br"; const n = new Date(); return ["", "/legal", ...LEGAL.map((d) => `/legal/${d.slug}`)].map((p) => ({ url: b + p, lastModified: n, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.5 })); }
