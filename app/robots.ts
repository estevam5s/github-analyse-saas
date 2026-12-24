import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/admin", "/api"] }, sitemap: "https://github-analyse-saas.vercel.app/sitemap.xml", host: "https://github-analyse-saas.vercel.app" }; }
