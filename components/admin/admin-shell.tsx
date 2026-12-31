"use client";

import {
  Activity, BarChart3, Bot, CreditCard, DatabaseBackup, Flag, Globe2, KeyRound, LayoutDashboard,
  LifeBuoy, MessageSquareHeart, Package, Palette, Receipt, ScrollText, Search, Tag, Users, Wallet, ArrowLeft,
} from "lucide-react";

import { AppShell, type ShellConta, type ShellSection } from "@/components/shell/app-shell";

const t = (tab: string) => (tab === "overview" ? "/admin" : `/admin?tab=${tab}`);

/** Admin no mesmo trilho do painel: cada módulo é uma rota própria (?tab=). */
export function AdminShell({ pinned, tema, conta, children }: { pinned: boolean; tema: "claro" | "escuro"; conta: ShellConta; children: React.ReactNode }) {
  const sections: ShellSection[] = [
    { items: [
      { href: t("overview"), label: "Visão geral", icon: LayoutDashboard },
      { href: t("analytics"), label: "Analytics", icon: BarChart3 },
      { href: t("visitors"), label: "Visitantes", icon: Globe2 },
    ] },
    { title: "Pessoas e receita", items: [
      { href: t("users"), label: "Usuários", icon: Users },
      { href: t("subscriptions"), label: "Assinaturas", icon: CreditCard },
      { href: t("payments"), label: "Pagamentos", icon: Wallet },
      { href: t("plans"), label: "Planos", icon: Receipt },
      { href: t("products"), label: "Produtos", icon: Package },
      { href: t("promotions"), label: "Promoções", icon: Tag },
    ] },
    { title: "Operação", items: [
      { href: t("ai"), label: "IA", icon: Bot },
      { href: t("monitoring"), label: "Monitoramento", icon: Activity },
      { href: t("logs"), label: "Logs", icon: ScrollText },
      { href: t("backup"), label: "Backup", icon: DatabaseBackup },
      { href: t("keys"), label: "API keys", icon: KeyRound },
      { href: t("flags"), label: "Feature flags", icon: Flag },
    ] },
    { title: "Marca e contato", items: [
      { href: t("seo"), label: "SEO", icon: Search },
      { href: "/admin/marca", label: "Marca", icon: Palette },
      { href: t("support"), label: "Suporte", icon: LifeBuoy },
      { href: "/admin/feedback", label: "Feedbacks", icon: MessageSquareHeart },
    ] },
  ];
  return (
    <AppShell
      sections={sections}
      footer={[{ href: "/dashboard", label: "Voltar ao painel", icon: ArrowLeft }]}
      tabbar={[
        { href: t("overview"), label: "Visão geral", icon: LayoutDashboard },
        { href: t("users"), label: "Usuários", icon: Users },
        { href: t("payments"), label: "Pagamentos", icon: Wallet },
        { href: t("monitoring"), label: "Monitoramento", icon: Activity },
      ]}
      conta={conta}
      temaInicial={tema}
      brand={{ name: "Administração", href: "/admin" }}
      pinnedInicial={pinned}
    >
      {children}
    </AppShell>
  );
}
