import type { Metadata } from "next";
import { CookieConsent } from "@/components/cookie-consent";
import { ScrollFX } from "@/components/scroll-fx";
import { Inter, JetBrains_Mono } from "next/font/google";

import "./globals.css";

import ChatSistema from "@/components/ChatSistema";
import { DadosDoSite } from "@/components/legal/dados-do-site";
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap", preload: false });
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mono",
  display: "swap",
});

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "GitAnalytica";
const APP_URL = "https://gitanalytica.sysresearch.com.br";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: `${APP_NAME}: Analytics, Gestão e IA para o seu GitHub`,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "Plataforma de Analytics, gestão e Inteligência Artificial para GitHub. Métricas de commits, PRs, releases, contributors, code review com IA, score de qualidade e detecção de vulnerabilidades.",
  keywords: ["github analytics", "code review ia", "devops", "métricas de engenharia", "github saas"],
  openGraph: {
    title: `${APP_NAME}: Analytics + IA para GitHub`,
    description: "Métricas de engenharia, gestão de repositórios e IA para o seu GitHub.",
    type: "website",
    url: APP_URL,
    siteName: APP_NAME,
    locale: "pt_BR",
    images: [{ url: `${APP_URL}/og.png`, width: 1200, height: 630, alt: APP_NAME }],
  },
  twitter: { card: "summary_large_image", title: `${APP_NAME}: Analytics + IA para GitHub`, description: "Métricas de engenharia, gestão de repositórios e IA para o seu GitHub.", images: [`${APP_URL}/og.png`] },
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/favicon.svg", type: "image/svg+xml" }], apple: "/apple-icon.png" },
  robots: { index: true, follow: true },
};

async function getBrandStyle(): Promise<string> {
  try {
    const { createClient } = await import("@supabase/supabase-js");
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "", process.env.SUPABASE_SERVICE_ROLE || process.env.SUPABASE_SERVICE_ROLE_KEY || "", { auth: { autoRefreshToken: false, persistSession: false } });
    const { data } = await sb.from("brand_settings").select("*").eq("id", 1).maybeSingle();
    const b: any = data || {};
    return `:root{--logo-site-px:${b.logo_site_px ?? 40}px;--logo-login-px:${b.logo_login_px ?? 48}px;--logo-dashboard-px:${b.logo_dashboard_px ?? 36}px;--logo-admin-px:${b.logo_admin_px ?? 36}px;--favicon-px:${b.favicon_px ?? 32}px;}`;
  } catch { return ":root{--logo-site-px:40px;--logo-login-px:48px;--logo-dashboard-px:36px;--logo-admin-px:36px;--favicon-px:32px;}"; }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const brandStyle = await getBrandStyle();
  return (
    <html lang="pt-BR" className={`${mono.variable} ${sans.variable}`}>
      <body className="min-h-screen bg-canvas font-mono text-ink antialiased"><style dangerouslySetInnerHTML={{ __html: brandStyle }} /><ScrollFX />{children}<CookieConsent />        <ChatSistema />
      <DadosDoSite /></body>
    </html>
  );
}
