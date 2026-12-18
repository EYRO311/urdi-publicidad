"use server";

import { z } from "zod";
import { getQuoteByToken } from "@/lib/quotes";
import { createPreference, isMercadoPagoConfigured } from "@/lib/mercadopago";
import { createServiceClient } from "@/lib/supabase/service";

const schema = z.object({ publicToken: z.string().min(1) });

export async function createPaymentPreference(
  publicToken: string
): Promise<{ initPoint: string | null; error: string | null }> {
  const parsed = schema.safeParse({ publicToken });
  if (!parsed.success) {
    return { initPoint: null, error: "Datos inválidos." };
  }
  if (!isMercadoPagoConfigured()) {
    return { initPoint: null, error: "El pago en línea no está disponible por ahora." };
  }

  const quote = await getQuoteByToken(parsed.data.publicToken);
  if (!quote) {
    return { initPoint: null, error: "No se encontró la cotización." };
  }
  if (quote.payment_status !== "pendiente") {
    return { initPoint: null, error: "Esta cotización ya fue pagada." };
  }

  const { id, initPoint } = await createPreference(quote);

  const supabase = createServiceClient();
  await supabase.from("quote_payments").insert({
    quote_id: quote.id,
    method: "mercado_pago",
    status: "pendiente",
    amount: quote.total,
    mp_preference_id: id,
  });

  return { initPoint, error: null };
}
