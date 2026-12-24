import { createHash } from "node:crypto";

import { createAdminClient, getAccessForUser, type Access } from "@/lib/saas";

/** Autentica uma requisição da API pública v1 via Bearer gan_… Retorna o Access do dono da chave. */
export async function authApiKey(req: Request): Promise<{ access: Access } | { error: string; status: number }> {
  const auth = req.headers.get("authorization") || "";
  const key = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!key.startsWith("gan_")) return { error: "missing_api_key", status: 401 };

  const hash = createHash("sha256").update(key).digest("hex");
  const admin = createAdminClient();
  const { data } = await admin
    .from("user_api_keys")
    .select("id,user_id,active")
    .eq("key_hash", hash)
    .maybeSingle();
  if (!data || !data.active) return { error: "invalid_api_key", status: 401 };

  const { data: profile } = await admin.from("profiles").select("email").eq("id", data.user_id).maybeSingle();
  const access = await getAccessForUser(data.user_id, profile?.email ?? null);
  if (!access.limits.api_access) return { error: "plan_required", status: 402 };

  admin.from("user_api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", data.id).then(() => {});
  return { access };
}
