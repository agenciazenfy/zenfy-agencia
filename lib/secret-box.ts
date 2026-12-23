import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

/**
 * Criptografia dos tokens de integração (AES-256-GCM).
 * A chave vem de INTEGRATIONS_SECRET (recomendado) ou, se não existir, da chave
 * secreta do Supabase. Assim, quem tiver só o banco de dados não consegue ler os tokens.
 * Se a chave mudar, basta salvar os tokens de novo no admin.
 */
function key() {
  const material = process.env.INTEGRATIONS_SECRET?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!material) throw new Error("Configure SUPABASE_SERVICE_ROLE_KEY (ou INTEGRATIONS_SECRET) na Vercel.");
  return createHash("sha256").update(`zenfy-integrations:${material}`).digest();
}

export function seal(plain: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return `v1:${Buffer.concat([iv, cipher.getAuthTag(), enc]).toString("base64")}`;
}

export function open(sealed: string) {
  if (!sealed.startsWith("v1:")) throw new Error("Formato de token desconhecido.");
  const raw = Buffer.from(sealed.slice(3), "base64");
  const decipher = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
}

/** Final do token, para mostrar no admin sem revelar o token. */
export const hint = (token: string) => `••••${token.slice(-4)}`;
