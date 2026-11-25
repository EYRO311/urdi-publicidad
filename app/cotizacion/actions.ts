"use server";

import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/service";
import { priceLine, quoteTotals, PricingValidationError } from "@/lib/pricing";
import { sendQuoteEmail } from "@/lib/email";

const lineSchema = z.object({
  productId: z.string().uuid(),
  qty: z.coerce.number().int().min(1, "La cantidad debe ser al menos 1."),
  optionIds: z.array(z.string().uuid()).default([]),
});

const createQuoteSchema = z.object({
  customerName: z.string().trim().min(1, "Escribe tu nombre.").max(120),
  customerPhone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "El WhatsApp debe tener 10 dígitos, sin lada de país."),
  customerEmail: z
    .union([z.literal(""), z.string().trim().email("El correo no es válido.")])
    .optional()
    .transform((value) => (value ? value : null))
    .nullable(),
  lines: z.array(lineSchema).min(1, "Tu cotización está vacía."),
});

export type CreateQuoteInput = z.input<typeof createQuoteSchema>;

export type CreateQuoteResult =
  | { ok: true; folio: string; token: string }
  | { ok: false; error: string };

type ProductRow = {
  id: string;
  name: string;
  base_price: number;
  unit: string;
  min_qty: number;
  active: boolean;
  categories: { name: string } | null;
  option_groups: Array<{
    id: string;
    name: string;
    options: Array<{ id: string; name: string; price_delta: number; active: boolean }> | null;
  }> | null;
  volume_tiers: Array<{ min_qty: number; discount_pct: number }> | null;
};

type PreparedLine = {
  product_id: string;
  product_name: string;
  category_name: string;
  options: Array<{ group: string; option: string; price_delta: number }>;
  qty: number;
  unit: string;
  unit_price: number;
  discount_pct: number;
  line_total: number;
};

/**
 * Crea una cotización recalculando precios en el servidor (CLAUDE.md §5): no
 * confía en los montos que manda el navegador, vuelve a leer cada producto y
 * sus opciones/escalas vigentes antes de guardar.
 */
export async function createQuote(input: CreateQuoteInput): Promise<CreateQuoteResult> {
  const parsed = createQuoteSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }
  const data = parsed.data;

  const supabase = createServiceClient();

  const { data: generalTiersRows, error: tiersError } = await supabase
    .from("volume_tiers")
    .select("min_qty, discount_pct")
    .is("product_id", null);
  if (tiersError) {
    return { ok: false, error: "No se pudieron cargar las escalas de descuento." };
  }
  const generalTiers = (generalTiersRows ?? []).map((t) => ({
    min_qty: t.min_qty,
    discount_pct: Number(t.discount_pct),
  }));

  const preparedLines: PreparedLine[] = [];

  for (const line of data.lines) {
    const { data: productData, error: productError } = await supabase
      .from("products")
      .select(
        "id, name, base_price, unit, min_qty, active, categories(name), option_groups(id, name, options(id, name, price_delta, active)), volume_tiers(min_qty, discount_pct)"
      )
      .eq("id", line.productId)
      .single();

    const product = productData as unknown as ProductRow | null;

    if (productError || !product || !product.active) {
      return { ok: false, error: "Uno de los productos de tu cotización ya no está disponible." };
    }

    try {
      const allOptions = (product.option_groups ?? []).flatMap((group) =>
        (group.options ?? []).map((option) => ({ ...option, groupName: group.name }))
      );
      const selected = line.optionIds.map((optionId) => {
        const opt = allOptions.find((o) => o.id === optionId && o.active);
        if (!opt) {
          throw new PricingValidationError(
            "Una de las opciones elegidas ya no está disponible. Vuelve a armar tu cotización."
          );
        }
        return opt;
      });

      const priced = priceLine({
        basePrice: Number(product.base_price),
        minQty: product.min_qty,
        qty: line.qty,
        selectedOptions: selected.map((o) => ({ price_delta: Number(o.price_delta) })),
        productTiers: (product.volume_tiers ?? []).map((t) => ({
          min_qty: t.min_qty,
          discount_pct: Number(t.discount_pct),
        })),
        generalTiers,
      });

      preparedLines.push({
        product_id: product.id,
        product_name: product.name,
        category_name: product.categories?.name ?? "",
        options: selected.map((o) => ({
          group: o.groupName,
          option: o.name,
          price_delta: Number(o.price_delta),
        })),
        qty: line.qty,
        unit: product.unit,
        unit_price: priced.unitPrice,
        discount_pct: priced.discountPct,
        line_total: priced.lineTotal,
      });
    } catch (err) {
      if (err instanceof PricingValidationError) {
        return { ok: false, error: `${product.name}: ${err.message}` };
      }
      throw err;
    }
  }

  const totals = quoteTotals(preparedLines.map((l) => l.line_total));

  const { data: quote, error: quoteError } = await supabase
    .from("quotes")
    .insert({
      customer_name: data.customerName,
      customer_phone: data.customerPhone,
      customer_email: data.customerEmail,
      subtotal: totals.subtotal,
      iva: totals.iva,
      total: totals.total,
    })
    .select("id, folio, public_token")
    .single();

  if (quoteError || !quote) {
    return { ok: false, error: "No se pudo guardar tu cotización. Intenta de nuevo." };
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
    return { ok: false, error: "No se pudieron guardar las partidas de tu cotización." };
  }

  await supabase.from("quote_events").insert({ quote_id: quote.id, type: "creada", data: {} });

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
      });
    }
  }

  return { ok: true, folio: quote.folio, token: quote.public_token };
}
