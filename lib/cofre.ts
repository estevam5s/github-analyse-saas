import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

/**
 * Cifra os tokens do GitHub antes de irem para o banco (AES-256-GCM).
 * A chave fica só no servidor, em GITHUB_TOKENS_KEY. Quem perder a chave não perde dados:
 * basta conectar a conta do GitHub de novo.
 */
const MARCA = "v1:";

function chave(): Buffer {
  const k = process.env.GITHUB_TOKENS_KEY;
  if (!k || k.length < 32) throw new Error("GITHUB_TOKENS_KEY ausente ou curta");
  return createHash("sha256").update(k).digest();
}

export const cifrado = (v: string) => v.startsWith(MARCA);

export function cifrar(texto: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", chave(), iv);
  const corpo = Buffer.concat([c.update(texto, "utf8"), c.final()]);
  return MARCA + Buffer.concat([iv, c.getAuthTag(), corpo]).toString("base64");
}

/** Devolve o token. Linha antiga, ainda em texto, volta como está; valor adulterado ou de outra chave volta nulo. */
export function decifrar(valor: string | null | undefined): string | null {
  if (!valor) return null;
  if (!cifrado(valor)) return valor;
  try {
    const b = Buffer.from(valor.slice(MARCA.length), "base64");
    const d = createDecipheriv("aes-256-gcm", chave(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}
