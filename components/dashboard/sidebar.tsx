"use client";

import * as React from "react";

import {
  Activity,
  BarChart3,
  Bot,
  Building2,
  CalendarDays,
  CircleDot,
  CreditCard,
  Download,
  FileSearch,
  Gauge,
  GitBranch,
  GitPullRequest,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  Settings,
  Share2,
  Shield,
  ShieldCheck,
  Users,
  Webhook,
  Workflow,
  X,
} from "lucide-react";

import { AppShell } from "@/components/shell/app-shell";

type Item = { href: string; label: string; icon: React.ElementType; locked?: boolean };
type Section = { title?: string; items: Item[] };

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

export function DashboardShell({ plan, isAdmin, flags, pinned, children }: { plan: string; isAdmin: boolean; flags: SidebarFlags; pinned: boolean; children: React.ReactNode }) {
  const sections: Section[] = [
    {
      items: [
        { href: "/dashboard", label: "Visão geral", icon: LayoutDashboard },
        { href: "/dashboard/repositorios", label: "Repositórios", icon: GitBranch },
        { href: "/dashboard/atividade", label: "Atividade", icon: CalendarDays },
        { href: "/dashboard/pulls", label: "Pull requests", icon: GitPullRequest },
        { href: "/dashboard/issues", label: "Issues", icon: CircleDot },
        { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3, locked: !flags.advanced_analytics },
        { href: "/dashboard/dora", label: "Métricas DORA", icon: Activity, locked: !flags.advanced_analytics },
      ],
    },
    {
      title: "IA",
      items: [
        { href: "/dashboard/ia", label: "Inteligência IA", icon: Bot },
        { href: "/dashboard/qualidade", label: "Qualidade & Arq.", icon: Gauge, locked: !flags.quality_score },
        { href: "/dashboard/seguranca", label: "Segurança", icon: ShieldCheck, locked: !flags.vuln_scan },
      ],
    },
    {
      title: "Automação",
      items: [
        { href: "/dashboard/automacoes", label: "Automações", icon: Workflow, locked: !flags.webhooks },
        { href: "/dashboard/webhooks", label: "Webhooks", icon: Webhook, locked: !flags.webhooks },
        { href: "/dashboard/api", label: "API de acesso", icon: KeyRound, locked: !flags.api_access },
      ],
    },
    {
      title: "Time",
      items: [
        { href: "/dashboard/equipe", label: "Equipe", icon: Users, locked: flags.members !== -1 && flags.members <= 1 },
        { href: "/dashboard/organizacao", label: "Organização", icon: Building2, locked: !flags.org_management },
        { href: "/dashboard/compartilhados", label: "Compartilhados", icon: Share2, locked: !flags.shared_dashboards },
        { href: "/dashboard/relatorios", label: "DORA por time", icon: FileSearch, locked: !flags.dora_teams },
      ],
    },
    {
      title: "Enterprise",
      items: [
        { href: "/dashboard/auditoria", label: "Auditoria", icon: ScrollText, locked: !flags.audit_advanced },
        { href: "/dashboard/exportacao", label: "Exportação", icon: Download, locked: !flags.data_export },
        { href: "/dashboard/whitelabel", label: "White-label", icon: Palette, locked: !flags.white_label },
      ],
    },
  ];

  const footerItems: Item[] = [
    { href: "/assinatura", label: "Assinatura", icon: CreditCard },
    { href: "/conta", label: "Conta", icon: Settings },
  ];
  if (isAdmin) footerItems.push({ href: "/admin", label: "Admin", icon: Shield });

  return (
    <AppShell
      sections={sections}
      footer={footerItems}
      tabbar={[
        { href: "/dashboard", label: "Visão geral", icon: LayoutDashboard },
        { href: "/dashboard/repositorios", label: "Repositórios", icon: GitBranch },
        { href: "/dashboard/ia", label: "Inteligência IA", icon: Bot },
        { href: "/conta", label: "Conta", icon: Settings },
      ]}
      badge={{ label: "Plano", value: plan }}
      brand={{ name: "GitAnalytica", mark: "G", href: "/dashboard" }}
      pinnedInicial={pinned}
    >
      {children}
    </AppShell>
  );
}
