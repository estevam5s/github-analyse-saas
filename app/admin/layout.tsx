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
  return <AdminShell pinned={(await cookies()).get("sx-lateral")?.value === "fixa"}>{children}</AdminShell>;
}
