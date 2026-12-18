import { createHmac, timingSafeEqual } from "crypto";

const TTL_MS = 15 * 60 * 1000;

function getSecret(): string {
  const secret = process.env.EMAIL_LOOKUP_SECRET;
  if (!secret) throw new Error("EMAIL_LOOKUP_SECRET no está configurado.");
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

/** Firma un correo con una expiración corta, sin necesidad de guardar nada en la base. */
export function signEmailLookupToken(email: string, now: number = Date.now()): string {
  const expiresAt = now + TTL_MS;
  const payload = `${email.toLowerCase()}|${expiresAt}`;
  const signature = sign(payload);
  return Buffer.from(`${payload}|${signature}`).toString("base64url");
}

export type VerifyResult = { email: string } | { error: "formato" | "expirado" | "firma" };

/** Verifica un token generado por signEmailLookupToken. No lanza: devuelve un resultado tipado. */
export function verifyEmailLookupToken(token: string, now: number = Date.now()): VerifyResult {
  let decoded: string;
  try {
    decoded = Buffer.from(token, "base64url").toString("utf8");
  } catch {
    return { error: "formato" };
  }

  const parts = decoded.split("|");
  if (parts.length !== 3) return { error: "formato" };
  const [email, expiresAtRaw, signature] = parts;
  const expiresAt = Number(expiresAtRaw);
  if (!email || !Number.isFinite(expiresAt)) return { error: "formato" };

  const payload = `${email}|${expiresAtRaw}`;
  const expectedSignature = sign(payload);

  const expectedBuf = Buffer.from(expectedSignature);
  const receivedBuf = Buffer.from(signature ?? "");
  if (expectedBuf.length !== receivedBuf.length || !timingSafeEqual(expectedBuf, receivedBuf)) {
    return { error: "firma" };
  }

  if (now > expiresAt) return { error: "expirado" };

  return { email };
}
