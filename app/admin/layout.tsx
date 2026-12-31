import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import { createSupabaseServer } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/saas";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");
  if (!isAdminEmail(user.email)) redirect("/dashboard");
  const c = await cookies();
  return <AdminShell pinned={c.get("sx-lateral")?.value !== "auto"} tema={c.get("ga-tema")?.value === "escuro" ? "escuro" : "claro"} conta={{ nome: user.email?.split("@")[0] ?? "admin", email: user.email ?? null }}><main id="conteudo" tabIndex={-1} className="w-full px-4 py-4 lg:px-5">{children}</main></AdminShell>;
}
