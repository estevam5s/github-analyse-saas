"use client";

import * as React from "react";

import { BarChart3, Bot, Building2, CalendarDays, CircleDot, Download, GitBranch, GitPullRequest, House, KeyRound, Palette, ScrollText, Settings, Share2, Shield, Users, Webhook, Workflow } from "lucide-react";

import { AppShell, type ShellConta, type ShellItem, type ShellSection } from "@/components/shell/app-shell";

/** flags vindas do servidor (snapshot dos limits do plano) */
export type SidebarFlags = {
  advanced_analytics: boolean;
  vuln_scan: boolean;
  quality_score: boolean;
  api_access: boolean;
  webhooks: boolean;
  org_management: boolean;
  shared_dashboards: boolean;
  dora_teams: boolean;
  data_export: boolean;
  audit_advanced: boolean;
  white_label: boolean;
  members: number;
};

export function DashboardShell({ plano, isAdmin, flags, pinned, tema, conta, children }: { plano: { texto: string; acao: string; href: string }; isAdmin: boolean; flags: SidebarFlags; pinned: boolean; tema: "claro" | "escuro"; conta: ShellConta; children: React.ReactNode }) {
  const sections: ShellSection[] = [
    { items: [
      { href: "/dashboard", label: "Visão geral", icon: House },
      { href: "/dashboard/repositorios", label: "Repositórios", icon: GitBranch },
      { href: "/dashboard/pulls", label: "Pull requests", icon: GitPullRequest },
      { href: "/dashboard/issues", label: "Issues", icon: CircleDot },
      { href: "/dashboard/atividade", label: "Atividade", icon: CalendarDays },
      { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3, locked: !flags.advanced_analytics, filhos: [
        { href: "/dashboard/explorar", label: "Explorar", locked: !flags.advanced_analytics }, { href: "/dashboard/ao-vivo", label: "Ao vivo" }, { href: "/dashboard/dora", label: "Métricas DORA", locked: !flags.advanced_analytics }, { href: "/dashboard/relatorios", label: "DORA por time", locked: !flags.dora_teams },
      ] },
      { href: "/dashboard/ia", label: "Inteligência", icon: Bot, filhos: [{ href: "/dashboard/qualidade", label: "Qualidade", locked: !flags.quality_score }, { href: "/dashboard/seguranca", label: "Segurança", locked: !flags.vuln_scan }] },
    ] },
    { title: "Automação", items: [
      { href: "/dashboard/automacoes", label: "Automações", icon: Workflow, locked: !flags.webhooks },
      { href: "/dashboard/webhooks", label: "Webhooks", icon: Webhook, locked: !flags.webhooks },
      { href: "/dashboard/api", label: "API de acesso", icon: KeyRound, locked: !flags.api_access },
    ] },
    { title: "Time", items: [
      { href: "/dashboard/equipe", label: "Equipe", icon: Users, locked: flags.members !== -1 && flags.members <= 1 },
      { href: "/dashboard/organizacao", label: "Organização", icon: Building2, locked: !flags.org_management },
      { href: "/dashboard/compartilhados", label: "Compartilhados", icon: Share2, locked: !flags.shared_dashboards },
    ] },
    { title: "Empresa", items: [
      { href: "/dashboard/auditoria", label: "Auditoria", icon: ScrollText, locked: !flags.audit_advanced },
      { href: "/dashboard/exportacao", label: "Exportação", icon: Download, locked: !flags.data_export },
      { href: "/dashboard/whitelabel", label: "Marca própria", icon: Palette, locked: !flags.white_label },
    ] },
  ];
  const footer: ShellItem[] = [...(isAdmin ? [{ href: "/admin", label: "Administração", icon: Shield }] : []), { href: "/conta", label: "Configurações", icon: Settings }];
  return (
    <AppShell sections={sections} footer={footer} plano={plano} conta={conta} avisos buscarRepos pinnedInicial={pinned} temaInicial={tema} brand={{ name: "GitAnalytica", href: "/dashboard" }}
      tabbar={[{ href: "/dashboard", label: "Visão geral", icon: House }, { href: "/dashboard/repositorios", label: "Repositórios", icon: GitBranch }, { href: "/dashboard/explorar", label: "Explorar", icon: BarChart3 }, { href: "/dashboard/ia", label: "Inteligência", icon: Bot }]}>
      {children}
    </AppShell>
  );
}
