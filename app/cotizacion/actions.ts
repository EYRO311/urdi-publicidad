"use server";

import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/service";
import { buildQuoteFromLines } from "@/lib/quotes-write";
import { sendQuoteEmail } from "@/lib/email";
import { QUOTE_DESIGNS_BUCKET, customDesignUrl } from "@/lib/storage";
import { formatCustomizationSummary, hasCustomizationContent } from "@/lib/customization";

const customizationSchema = z
  .object({
    text: z.string().trim().max(120).optional(),
    subtext: z.string().trim().max(120).optional(),
    fontId: z.string().trim().max(40).optional(),
    fontLabel: z.string().trim().max(40).optional(),
    colorHex: z.string().trim().max(24).optional(),
    colorName: z.string().trim().max(40).optional(),
    baseColorHex: z.string().trim().max(24).optional(),
    baseColorName: z.string().trim().max(40).optional(),
    logoPath: z
      .string()
      .trim()
      .max(240)
      .refine((v) => !v || /^designs\/[a-zA-Z0-9._-]+$/.test(v), {
        message: "Ruta de diseño inválida.",
      })
      .optional(),
    logoName: z.string().trim().max(120).optional(),
    notes: z.string().trim().max(400).optional(),
  })
  .optional()
  .nullable();

const lineSchema = z.object({
  productId: z.string().uuid(),
  qty: z.coerce.number().int().min(1, "La cantidad debe ser al menos 1."),
  optionIds: z.array(z.string().uuid()).default([]),
  customization: customizationSchema,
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

const ALLOWED_DESIGN_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
]);

export type UploadCustomDesignResult =
  | { ok: true; path: string; url: string; name: string }
  | { ok: false; error: string };

/**
 * Sube un logo o arte enviado por un cliente desde el personalizador al bucket
 * público `quote-designs` usando `service_role` con validación estricta de tipo y peso.
 */
export async function uploadCustomDesign(formData: FormData): Promise<UploadCustomDesignResult> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Selecciona una imagen de tu logo o diseño." };
  }
  if (!ALLOWED_DESIGN_TYPES.has(file.type)) {
    return { ok: false, error: "Formato no permitido. Usa PNG, JPG, WEBP o SVG." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { ok: false, error: "El archivo debe pesar menos de 5 MB." };
  }

  const extMap: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "image/svg+xml": "svg",
  };
  const ext = extMap[file.type] ?? "png";
  const uniqueId = crypto.randomUUID();
  const path = `designs/${Date.now()}-${uniqueId}.${ext}`;

  const supabase = createServiceClient();

  let { error: uploadError } = await supabase.storage
    .from(QUOTE_DESIGNS_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });

  // Si aún no se corrió la migración 0007, intentamos crear el bucket una sola vez.
  if (uploadError && /not found|bucket/i.test(uploadError.message)) {
    await supabase.storage.createBucket(QUOTE_DESIGNS_BUCKET, { public: true });
    const retry = await supabase.storage
      .from(QUOTE_DESIGNS_BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false });
    uploadError = retry.error;
  }

  if (uploadError) {
    return { ok: false, error: "No se pudo subir el archivo. Intenta de nuevo." };
  }

  const url = customDesignUrl(path);
  if (!url) {
    return { ok: false, error: "No se pudo generar el enlace de la imagen." };
  }

  return { ok: true, path, url, name: file.name.slice(0, 120) };
}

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

  const built = await buildQuoteFromLines(
    data.lines.map((l) => ({
      productId: l.productId,
      qty: l.qty,
      optionIds: l.optionIds,
      customization: hasCustomizationContent(l.customization) ? l.customization : null,
    })),
    supabase
  );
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
      subtotal: totals.subtotal,
      iva: totals.iva,
      total: totals.total,
    })
    .select("id, folio, public_token")
    .single();

  if (quoteError || !quote) {
    return { ok: false, error: "No se pudo guardar tu cotización. Intenta de nuevo." };
  }

  let { error: itemsError } = await supabase.from("quote_items").insert(
    preparedLines.map((l) => ({
      quote_id: quote.id,
      product_id: l.product_id,
      product_name: l.product_name,
      category_name: l.category_name,
      options: l.options,
      customization: l.customization,
      qty: l.qty,
      unit: l.unit,
      unit_price: l.unit_price,
      discount_pct: l.discount_pct,
      line_total: l.line_total,
    }))
  );

  // Respaldo seguro si la migración 0007 todavía no se ha ejecutado en Supabase.
  if (itemsError && (itemsError.code === "42703" || itemsError.message.includes("customization"))) {
    const fallback = await supabase.from("quote_items").insert(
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
    itemsError = fallback.error;

    const customNotes = preparedLines
      .map((l) => {
        const s = formatCustomizationSummary(l.customization);
        return s ? `${l.product_name}: ${s}` : null;
      })
      .filter(Boolean)
      .join("\n");
    if (customNotes) {
      await supabase.from("quotes").update({ notes: customNotes }).eq("id", quote.id);
    }
  }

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
      items: preparedLines.map((l) => {
        const optLabels = l.options.map((o) => o.option);
        const customSummary = formatCustomizationSummary(l.customization);
        if (customSummary) optLabels.push(customSummary);
        return {
          productName: l.product_name,
          optionsLabel: optLabels.join(" · "),
          qty: l.qty,
          unit: l.unit,
          lineTotal: l.line_total,
        };
      }),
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
