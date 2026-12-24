import { redirect } from "next/navigation";
import { createSupabaseServer, createAdminClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/saas";
export const dynamic = "force-dynamic";
type F = { id:number; name:string|null; email:string|null; type:string; message:string; created_at:string };
const TL:Record<string,string>={sugestao:"Sugestão",elogio:"Elogio",critica:"Crítica",bug:"Problema",outro:"Outro"};
export default async function AdminFeedback() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isAdminEmail(user.email)) redirect("/");
  const { data } = await createAdminClient().from("feedback").select("*").order("created_at",{ascending:false}).limit(300);
  const items = (data ?? []) as F[];
  return (<div className="sx-enter mx-auto max-w-4xl px-4 py-6 lg:px-8 lg:py-8"><div><p className="text-[12.5px] font-[560] text-mute">Administração</p><h1 className="mt-1 text-[1.75rem] font-[660] tracking-[-0.02em] text-ink">Feedbacks</h1><p className="mt-1 text-sm text-mute">{items.length} mensagem(ns).</p></div>{items.length===0?(<div className="mt-6 rounded-[22px] border-[1.5px] border-dashed border-hairline py-16 text-center text-mute">Nenhum feedback ainda.</div>):(<div className="mt-6 space-y-3">{items.map(f=>(<div key={f.id} className="sx-panel p-5"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-surface-card px-2.5 py-0.5 text-[11px] font-[620] text-ink">{TL[f.type]??f.type}</span><span className="text-sm font-medium">{f.name||"Anônimo"}</span>{f.email&&<span className="text-xs text-mute">· {f.email}</span>}<span className="ml-auto text-xs text-mute">{new Date(f.created_at).toLocaleString("pt-BR")}</span></div><p className="mt-2 whitespace-pre-wrap text-sm">{f.message}</p></div>))}</div>)}</div>);
}
