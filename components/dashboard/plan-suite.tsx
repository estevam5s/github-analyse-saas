"use client";

/* Componentes client das funcionalidades por plano: equipe, chaves de API,
   dashboards compartilhados, varredura de segurança, white-label e exportação. */

import * as React from "react";

import { Panel, PanelHeader } from "@/components/dashboard/ui";

async function api(path: string, init?: RequestInit) {
  const res = await fetch(path, { headers: { "Content-Type": "application/json" }, ...init });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, json };
}

function Btn({ children, onClick, disabled, tone = "ink", type = "button" }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean; tone?: "ink" | "ghost" | "danger"; type?: "button" | "submit" }) {
  const cls =
    tone === "ink"
      ? "bg-ink text-canvas hover:bg-ink-deep"
      : tone === "danger"
        ? "border border-danger/40 text-danger hover:bg-danger/5"
        : "border border-hairline text-charcoal hover:bg-surface-card";
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`inline-flex h-8 items-center rounded-sm px-3 text-[13px] font-medium transition disabled:opacity-50 ${cls}`}>
      {children}
    </button>
  );
}

const inputCls = "h-9 w-full rounded-sm border border-hairline bg-canvas px-3 text-[14px] text-ink outline-none focus:border-ink";

/* ───────────────────────── Equipe ───────────────────────── */

type Member = { id: string; email: string; role: string; status: string; created_at: string };

export function TeamManager({ initialMembers, limit, plan, canSso }: { initialMembers: Member[]; limit: number; plan: string; canSso: boolean }) {
  const [members, setMembers] = React.useState(initialMembers);
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState("member");
  const [msg, setMsg] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const seats = members.length + 1; // dono ocupa 1 assento
  const full = limit !== -1 && seats >= limit;

  async function invite(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const r = await api("/api/team", { method: "POST", body: JSON.stringify({ email, role }) });
    setBusy(false);
    if (!r.ok) {
      setMsg(r.json.error === "member_limit" ? `Limite de ${r.json.limit} assento(s) do plano atingido — faça upgrade para convidar mais.` : r.json.error === "already_invited" ? "Este e-mail já foi convidado." : "Não foi possível convidar.");
      return;
    }
    setMembers((m) => [...m, r.json.member]); setEmail("");
  }
  async function remove(id: string) {
    setMembers((m) => m.filter((x) => x.id !== id));
    await api("/api/team", { method: "DELETE", body: JSON.stringify({ id }) });
  }
  async function requestSso() {
    setMsg(null);
    const r = await api("/api/team/sso", { method: "POST", body: JSON.stringify({ provider: "SAML/OIDC" }) });
    setMsg(r.ok ? "Solicitação de SSO registrada — nossa equipe entra em contato." : "Não foi possível solicitar o SSO.");
  }

  return (
    <>
      <Panel>
        <PanelHeader title="Assentos" hint={limit === -1 ? "ilimitados no seu plano" : `${seats} de ${limit} usados (você + convidados)`} />
        <div className="p-4">
          <div className="flex items-center gap-1 text-[13px] font-bold tracking-tight text-ink" aria-hidden>
            {Array.from({ length: limit === -1 ? 10 : Math.min(limit, 24) }).map((_, i) => (
              <span key={i} className={i < seats ? "text-ink" : "text-ash"}>█</span>
            ))}
            {limit === -1 && <span className="text-mute">… ∞</span>}
          </div>
          <form onSubmit={invite} className="mt-4 flex flex-wrap items-center gap-2">
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="colega@empresa.com" className={`${inputCls} max-w-xs`} disabled={full} />
            <select value={role} onChange={(e) => setRole(e.target.value)} className="h-9 rounded-sm border border-hairline bg-canvas px-2 text-[14px]" disabled={full}>
              <option value="member">Membro</option>
              <option value="viewer">Leitura</option>
              <option value="admin">Admin</option>
            </select>
            <Btn type="submit" disabled={busy || full}>{busy ? "Convidando…" : "Convidar"}</Btn>
            {full && <span className="text-[13px] text-danger">Limite do plano {plan} atingido.</span>}
          </form>
          {msg && <p className="mt-2 text-[13px] text-mute">{msg}</p>}
        </div>
      </Panel>

      <Panel className="mt-6">
        <PanelHeader title="Membros" hint="convites e acessos da sua conta" />
        <div className="divide-y divide-hairline">
          <div className="flex items-center gap-2 px-4 py-2.5 text-[14px]">
            <span className="ascii-marker text-ink">[@]</span>
            <span className="font-medium text-ink">Você</span>
            <span className="ml-auto text-[12px] uppercase text-mute">owner</span>
          </div>
          {members.map((m) => (
            <div key={m.id} className="flex items-center gap-2 px-4 py-2.5 text-[14px]">
              <span className="ascii-marker text-ink">{m.status === "active" ? "[+]" : "[·]"}</span>
              <span className="truncate text-ink">{m.email}</span>
              <span className="text-[12px] uppercase text-mute">{m.role}</span>
              <span className="text-[12px] text-mute">{m.status === "invited" ? "convidado" : "ativo"}</span>
              <button onClick={() => remove(m.id)} className="ml-auto text-[12px] text-danger hover:underline">remover</button>
            </div>
          ))}
          {members.length === 0 && <p className="px-4 py-4 text-[14px] text-mute">Nenhum membro convidado ainda.</p>}
        </div>
      </Panel>

      {canSso && (
        <Panel className="mt-6">
          <PanelHeader title="SSO sob demanda" hint="SAML/OIDC para o seu time (plano Team+)" action={<Btn onClick={requestSso}>Solicitar SSO</Btn>} />
          <p className="px-4 py-3 text-[13px] text-mute">Abrimos um chamado prioritário e configuramos o provedor de identidade da sua empresa junto com você.</p>
        </Panel>
      )}
    </>
  );
}

/* ───────────────────────── Chaves de API ───────────────────────── */

type ApiKey = { id: string; name: string; prefix: string; active: boolean; last_used_at: string | null; created_at: string };

export function ApiKeysManager({ initialKeys }: { initialKeys: ApiKey[] }) {
  const [keys, setKeys] = React.useState(initialKeys);
  const [name, setName] = React.useState("");
  const [newKey, setNewKey] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await api("/api/keys", { method: "POST", body: JSON.stringify({ name: name || "Chave" }) });
    setBusy(false);
    if (r.ok) { setNewKey(r.json.key); setKeys((k) => [{ ...r.json.record, active: true, last_used_at: null }, ...k]); setName(""); }
  }
  async function revoke(id: string) {
    setKeys((k) => k.filter((x) => x.id !== id));
    await api("/api/keys", { method: "DELETE", body: JSON.stringify({ id }) });
  }

  return (
    <>
      <Panel>
        <PanelHeader title="Criar chave" hint="a chave completa aparece uma única vez" />
        <form onSubmit={create} className="flex flex-wrap items-center gap-2 p-4">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="ex.: CI do repositório" className={`${inputCls} max-w-xs`} />
          <Btn type="submit" disabled={busy}>{busy ? "Gerando…" : "Gerar chave"}</Btn>
        </form>
        {newKey && (
          <div className="mx-4 mb-4 rounded-sm border border-hairline bg-surface-soft p-3">
            <p className="text-[12px] uppercase tracking-wide text-mute">Copie agora — não será exibida de novo</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <code className="break-all text-[13px] font-bold text-ink">{newKey}</code>
              <Btn tone="ghost" onClick={() => navigator.clipboard.writeText(newKey)}>copiar</Btn>
            </div>
          </div>
        )}
      </Panel>

      <Panel className="mt-6">
        <PanelHeader title="Chaves ativas" />
        <div className="divide-y divide-hairline">
          {keys.map((k) => (
            <div key={k.id} className="flex flex-wrap items-center gap-2 px-4 py-2.5 text-[14px]">
              <span className="ascii-marker text-ink">[k]</span>
              <span className="font-medium text-ink">{k.name}</span>
              <code className="text-[12px] text-mute">{k.prefix}</code>
              <span className="text-[12px] text-mute">{k.last_used_at ? `último uso ${new Date(k.last_used_at).toLocaleDateString("pt-BR")}` : "nunca usada"}</span>
              <button onClick={() => revoke(k.id)} className="ml-auto text-[12px] text-danger hover:underline">revogar</button>
            </div>
          ))}
          {keys.length === 0 && <p className="px-4 py-4 text-[14px] text-mute">Nenhuma chave criada.</p>}
        </div>
      </Panel>
    </>
  );
}

/* ───────────────────────── Dashboards compartilhados ───────────────────────── */

type Share = { id: string; token: string; title: string; kind: string; active: boolean; created_at: string };

export function ShareManager({ initialShares, origin }: { initialShares: Share[]; origin: string }) {
  const [shares, setShares] = React.useState(initialShares);
  const [title, setTitle] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [copied, setCopied] = React.useState<string | null>(null);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await api("/api/share", { method: "POST", body: JSON.stringify({ title: title || "Métricas do time", kind: "overview" }) });
    setBusy(false);
    if (r.ok) { setShares((s) => [r.json.share, ...s]); setTitle(""); }
  }
  async function remove(id: string) {
    setShares((s) => s.filter((x) => x.id !== id));
    await api("/api/share", { method: "DELETE", body: JSON.stringify({ id }) });
  }
  function copy(token: string) {
    navigator.clipboard.writeText(`${origin}/share/${token}`);
    setCopied(token); setTimeout(() => setCopied(null), 1500);
  }

  return (
    <>
      <Panel>
        <PanelHeader title="Criar link público" hint="qualquer pessoa com o link vê as métricas (somente leitura)" />
        <form onSubmit={create} className="flex flex-wrap items-center gap-2 p-4">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="ex.: Métricas do time — Q3" className={`${inputCls} max-w-xs`} />
          <Btn type="submit" disabled={busy}>{busy ? "Criando…" : "Criar link"}</Btn>
        </form>
      </Panel>

      <Panel className="mt-6">
        <PanelHeader title="Links ativos" />
        <div className="divide-y divide-hairline">
          {shares.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center gap-2 px-4 py-2.5 text-[14px]">
              <span className="ascii-marker text-ink">[↗]</span>
              <span className="font-medium text-ink">{s.title}</span>
              <code className="truncate text-[12px] text-mute">/share/{s.token.slice(0, 10)}…</code>
              <div className="ml-auto flex items-center gap-2">
                <Btn tone="ghost" onClick={() => copy(s.token)}>{copied === s.token ? "copiado!" : "copiar link"}</Btn>
                <a href={`/share/${s.token}`} target="_blank" rel="noreferrer" className="text-[12px] text-charcoal underline underline-offset-2">abrir</a>
                <button onClick={() => remove(s.id)} className="text-[12px] text-danger hover:underline">excluir</button>
              </div>
            </div>
          ))}
          {shares.length === 0 && <p className="px-4 py-4 text-[14px] text-mute">Nenhum dashboard compartilhado.</p>}
        </div>
      </Panel>
    </>
  );
}

/* ───────────────────────── Varredura de segurança ───────────────────────── */

type Scan = { id: string; repo_full_name: string; status: string; summary: string | null; created_at: string };

export function VulnScanner({ repos, initialScans, aiUsed, aiLimit }: { repos: string[]; initialScans: Scan[]; aiUsed: number; aiLimit: number }) {
  const [scans, setScans] = React.useState(initialScans);
  const [repo, setRepo] = React.useState(repos[0] ?? "");
  const [busy, setBusy] = React.useState(false);
  const [open, setOpen] = React.useState<string | null>(null);
  const [used, setUsed] = React.useState(aiUsed);
  const [err, setErr] = React.useState<string | null>(null);

  async function run() {
    if (!repo) return;
    setBusy(true); setErr(null);
    const r = await api("/api/security/scan", { method: "POST", body: JSON.stringify({ repo }) });
    setBusy(false);
    if (!r.ok) { setErr(r.json.error === "ai_limit" ? `Cota de IA do mês esgotada (${r.json.used}/${r.json.limit}).` : "Falha na varredura."); return; }
    setScans((s) => [r.json.scan, ...s]); setUsed(r.json.used); setOpen(r.json.scan.id);
  }

  return (
    <>
      <Panel>
        <PanelHeader
          title="Nova varredura"
          hint={`analisa manifestos de dependências com IA · ${aiLimit === -1 ? `${used} ações usadas` : `${used}/${aiLimit} ações de IA no mês`}`}
        />
        <div className="flex flex-wrap items-center gap-2 p-4">
          <select value={repo} onChange={(e) => setRepo(e.target.value)} className="h-9 max-w-xs flex-1 rounded-sm border border-hairline bg-canvas px-2 text-[14px]">
            {repos.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <Btn onClick={run} disabled={busy || !repo}>{busy ? "Varrendo…" : "Rodar varredura"}</Btn>
          {err && <span className="text-[13px] text-danger">{err}</span>}
        </div>
      </Panel>

      <Panel className="mt-6">
        <PanelHeader title="Histórico de varreduras" />
        <div className="divide-y divide-hairline">
          {scans.map((s) => (
            <div key={s.id}>
              <button onClick={() => setOpen(open === s.id ? null : s.id)} className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-[14px] hover:bg-surface-soft">
                <span className={`ascii-marker ${s.status === "done" ? "text-ink" : "text-danger"}`}>{s.status === "done" ? "[✓]" : "[x]"}</span>
                <span className="font-medium text-ink">{s.repo_full_name}</span>
                <span className="ml-auto text-[12px] text-mute">{new Date(s.created_at).toLocaleString("pt-BR")}</span>
              </button>
              {open === s.id && s.summary && (
                <pre className="max-h-96 overflow-auto whitespace-pre-wrap border-t border-hairline bg-surface-soft px-4 py-3 text-[12.5px] leading-relaxed text-charcoal">{s.summary}</pre>
              )}
            </div>
          ))}
          {scans.length === 0 && <p className="px-4 py-4 text-[14px] text-mute">Nenhuma varredura executada ainda.</p>}
        </div>
      </Panel>
    </>
  );
}

/* ───────────────────────── White-label ───────────────────────── */

export function WhitelabelForm({ initial }: { initial: { brand_name: string | null; logo_url: string | null; accent_color: string | null; hide_badge: boolean } }) {
  const [form, setForm] = React.useState({
    brand_name: initial.brand_name ?? "",
    logo_url: initial.logo_url ?? "",
    accent_color: initial.accent_color ?? "#111111",
    hide_badge: initial.hide_badge,
  });
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const r = await api("/api/whitelabel", { method: "POST", body: JSON.stringify(form) });
    setBusy(false);
    setMsg(r.ok ? "Configurações salvas." : "Não foi possível salvar.");
  }

  return (
    <Panel>
      <PanelHeader title="Identidade da sua marca" hint="aplicada aos dashboards compartilhados e relatórios" />
      <form onSubmit={save} className="grid gap-4 p-4 sm:grid-cols-2">
        <label className="text-[13px] text-charcoal">
          Nome da marca
          <input value={form.brand_name} onChange={(e) => setForm({ ...form, brand_name: e.target.value })} placeholder="Minha Empresa" className={`${inputCls} mt-1`} />
        </label>
        <label className="text-[13px] text-charcoal">
          URL do logo
          <input value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} placeholder="https://…/logo.png" className={`${inputCls} mt-1`} />
        </label>
        <label className="text-[13px] text-charcoal">
          Cor de destaque
          <div className="mt-1 flex items-center gap-2">
            <input type="color" value={form.accent_color || "#111111"} onChange={(e) => setForm({ ...form, accent_color: e.target.value })} className="h-9 w-12 cursor-pointer rounded-sm border border-hairline bg-canvas" />
            <code className="text-[13px] text-mute">{form.accent_color}</code>
          </div>
        </label>
        <label className="flex items-center gap-2 self-end text-[13px] text-charcoal">
          <input type="checkbox" checked={form.hide_badge} onChange={(e) => setForm({ ...form, hide_badge: e.target.checked })} />
          Ocultar &quot;powered by GitAnalytica&quot; nos links públicos
        </label>
        <div className="sm:col-span-2">
          <Btn type="submit" disabled={busy}>{busy ? "Salvando…" : "Salvar"}</Btn>
          {msg && <span className="ml-3 text-[13px] text-mute">{msg}</span>}
        </div>
      </form>
    </Panel>
  );
}

/* ───────────────────────── Exportação ───────────────────────── */

export function ExportButtons() {
  const items: { what: string; label: string; desc: string }[] = [
    { what: "repos", label: "Repositórios", desc: "inventário completo com sinais (estrelas, forks, issues, linguagem)" },
    { what: "ai", label: "Ações de IA", desc: "histórico de análises executadas (até 1.000 registros)" },
    { what: "audit", label: "Auditoria", desc: "trilha de eventos da sua conta (até 1.000 registros)" },
  ];
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {items.map((it) => (
        <Panel key={it.what}>
          <PanelHeader title={it.label} hint={it.desc} />
          <div className="flex items-center gap-2 p-4">
            <a href={`/api/export?what=${it.what}&format=json`} className="inline-flex h-8 items-center rounded-sm bg-ink px-3 text-[13px] font-medium text-canvas hover:bg-ink-deep">JSON</a>
            <a href={`/api/export?what=${it.what}&format=csv`} className="inline-flex h-8 items-center rounded-sm border border-hairline px-3 text-[13px] font-medium text-charcoal hover:bg-surface-card">CSV</a>
          </div>
        </Panel>
      ))}
    </div>
  );
}
