"use server";

import { z } from "zod";
import { signEmailLookupToken } from "@/lib/email-lookup-token";
import { sendQuoteLookupEmail } from "@/lib/email";

const schema = z.object({ email: z.string().trim().email() });

// Siempre responde el mismo mensaje, exista o no el correo en la base, para
// no revelar qué correos tienen cotizaciones.
export async function requestQuoteLookupLink(email: string): Promise<{ error: string | null }> {
  const parsed = schema.safeParse({ email });
  if (!parsed.success) {
    return { error: "Escribe un correo válido." };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const token = signEmailLookupToken(parsed.data.email);
  const link = `${siteUrl}/mis-cotizaciones/ver?token=${encodeURIComponent(token)}`;

  await sendQuoteLookupEmail({ to: parsed.data.email, link });

  return { error: null };
}
