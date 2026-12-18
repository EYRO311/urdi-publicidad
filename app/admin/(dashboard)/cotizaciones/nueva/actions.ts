"use server";

import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/service";
import { buildQuoteFromLines, type QuoteLineInput } from "@/lib/quotes-write";
import { sendQuoteEmail } from "@/lib/email";
import { getCurrentProfile } from "@/lib/auth";

async function requireStaff() {
  const profile = await getCurrentProfile();
  if (!profile) throw new Error("No autorizado.");
  return profile;
}

const lineSchema = z.object({
  productId: z.string().uuid(),
  qty: z.coerce.number().int().min(1, "La cantidad debe ser al menos 1."),
  optionIds: z.array(z.string().uuid()).default([]),
});

const createStaffQuoteSchema = z.object({
  customerName: z.string().trim().min(1, "Escribe el nombre del cliente.").max(120),
  customerPhone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "El WhatsApp debe tener 10 dígitos, sin lada de país."),
  customerEmail: z
    .union([z.literal(""), z.string().trim().email("El correo no es válido.")])
    .optional()
    .transform((value) => (value ? value : null))
    .nullable(),
  initialStatus: z.enum(["nueva", "aceptada"]),
  lines: z.array(lineSchema).min(1, "Agrega al menos un producto."),
  markPaid: z.boolean().optional(),
  paymentMethod: z.enum(["efectivo", "transferencia", "terminal"]).optional(),
});

export type CreateStaffQuoteInput = z.input<typeof createStaffQuoteSchema>;
export type CreateStaffQuoteResult = { ok: true; id: string } | { ok: false; error: string };

/**
 * Propuesta creada por un empleado para un cliente que acude al local.
 * Igual que app/cotizacion/actions.ts (createQuote), recalcula precios en
 * el servidor con buildQuoteFromLines; no confía en lo que mande el panel.
 */
export async function createStaffQuote(input: CreateStaffQuoteInput): Promise<CreateStaffQuoteResult> {
  const profile = await requireStaff();

  const parsed = createStaffQuoteSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }
  const data = parsed.data;

  const supabase = createServiceClient();

  const lines: QuoteLineInput[] = data.lines.map((l) => ({
    productId: l.productId,
    qty: l.qty,
    optionIds: l.optionIds,
  }));
  const built = await buildQuoteFromLines(lines, supabase);
  if (!built.ok) {
    return { ok: false, error: built.error };
  }
  const { lines: preparedLines, totals } = built;

  const { data: quote, error: quoteError } = await supabase
    .from("quotes")
    .insert({
      customer_name: data.customerName,
      customer_phone: data.customerPhone,
      customer_email: data.customerEmail,
      status: data.initialStatus,
      subtotal: totals.subtotal,
      iva: totals.iva,
      total: totals.total,
    })
    .select("id, folio, public_token")
    .single();

  if (quoteError || !quote) {
    return { ok: false, error: "No se pudo guardar la cotización." };
  }

  const { error: itemsError } = await supabase.from("quote_items").insert(
    preparedLines.map((l) => ({
      quote_id: quote.id,
      product_id: l.product_id,
      product_name: l.product_name,
      category_name: l.category_name,
      options: l.options,
      qty: l.qty,
      unit: l.unit,
      unit_price: l.unit_price,
      discount_pct: l.discount_pct,
      line_total: l.line_total,
    }))
  );
  if (itemsError) {
    return { ok: false, error: "No se pudieron guardar las partidas." };
  }

  await supabase.from("quote_events").insert({
    quote_id: quote.id,
    type: "creada",
    data: { canal: "mostrador" },
    actor_id: profile.id,
  });

  if (data.markPaid && data.paymentMethod) {
    await supabase.from("quote_payments").insert({
      quote_id: quote.id,
      method: data.paymentMethod,
      status: "aprobado",
      amount: totals.total,
      recorded_by: profile.id,
    });
    await supabase.from("quotes").update({ payment_status: "aprobado" }).eq("id", quote.id);
    await supabase.from("quote_events").insert({
      quote_id: quote.id,
      type: "pago_registrado",
      data: { method: data.paymentMethod, amount: totals.total, canal: "manual" },
      actor_id: profile.id,
    });
  }

  if (data.customerEmail) {
    const sent = await sendQuoteEmail({
      to: data.customerEmail,
      customerName: data.customerName,
      folio: quote.folio,
      token: quote.public_token,
      items: preparedLines.map((l) => ({
        productName: l.product_name,
        optionsLabel: l.options.map((o) => o.option).join(", "),
        qty: l.qty,
        unit: l.unit,
        lineTotal: l.line_total,
      })),
      subtotal: totals.subtotal,
      iva: totals.iva,
      total: totals.total,
    });
    if (sent) {
      await supabase.from("quote_events").insert({
        quote_id: quote.id,
        type: "correo_enviado",
        data: { to: data.customerEmail },
        actor_id: profile.id,
      });
    }
  }

  return { ok: true, id: quote.id };
}
