import { beforeEach, describe, expect, it } from "vitest";
import { signEmailLookupToken, verifyEmailLookupToken } from "./email-lookup-token";

beforeEach(() => {
  process.env.EMAIL_LOOKUP_SECRET = "prueba-secreta";
});

describe("email-lookup-token", () => {
  it("round-trip: firma y verifica el mismo correo", () => {
    const now = Date.now();
    const token = signEmailLookupToken("cliente@correo.com", now);
    const result = verifyEmailLookupToken(token, now + 1000);
    expect(result).toEqual({ email: "cliente@correo.com" });
  });

  it("rechaza un token vencido", () => {
    const now = Date.now();
    const token = signEmailLookupToken("cliente@correo.com", now);
    const result = verifyEmailLookupToken(token, now + 16 * 60 * 1000);
    expect(result).toEqual({ error: "expirado" });
  });

  it("rechaza un token manipulado", () => {
    const now = Date.now();
    const token = signEmailLookupToken("cliente@correo.com", now);
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const [, expiresAt, signature] = decoded.split("|");
    const tampered = Buffer.from(`otro@correo.com|${expiresAt}|${signature}`).toString("base64url");
    const result = verifyEmailLookupToken(tampered, now + 1000);
    expect(result).toEqual({ error: "firma" });
  });

  it("rechaza un token con formato inválido", () => {
    const result = verifyEmailLookupToken("no-es-un-token-valido");
    expect(result).toEqual({ error: "formato" });
  });
});
