import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

import { getUserFromRequest } from "@/lib/saas";

/** Joga fora o que está guardado do GitHub desta pessoa. A próxima tela busca de novo. */
export async function POST(req: Request) {
  const u = await getUserFromRequest(req);
  if (!u) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  revalidateTag(`gh-${u.id}`);
  return NextResponse.json({ ok: true });
}
