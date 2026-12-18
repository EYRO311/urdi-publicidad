"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import { QUOTE_STATUSES } from "@/lib/quotes";
import { QUOTE_EVIDENCE_BUCKET } from "@/lib/storage";

const MAX_EVIDENCE_BYTES = 8 * 1024 * 1024;
const ALLOWED_EVIDENCE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

function evidenceExtension(file: File): string {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && fromName.length <= 5) return fromName;
  return file.type === "application/pdf" ? "pdf" : "jpg";
}

async function requireStaff() {
  const profile = await getCurrentProfile();
  if (!profile) throw new Error("No autorizado.");
  return profile;
}

const updateStatusSchema = z.object({
  quoteId: z.string().uuid(),
  status: z.enum(QUOTE_STATUSES as unknown as [string, ...string[]]),
});

export async function updateQuoteStatus(
  quoteId: string,
  status: string
): Promise<{ error: string | null }> {
  const profile = await requireStaff();

  const parsed = updateStatusSchema.safeParse({ quoteId, status });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }
  const nextStatus = parsed.data.status;

  const supabase = await createClient();

  const { data: current, error: currentError } = await supabase
    .from("quotes")
    .select("status")
    .eq("id", parsed.data.quoteId)
    .single();
  if (currentError || !current) {
    return { error: "No se encontró la cotización." };
  }
  if (current.status === nextStatus) {
    return { error: null };
  }

  const { error: updateError } = await supabase
    .from("quotes")
    .update({ status: nextStatus, updated_at: new Date().toISOString() })
    .eq("id", parsed.data.quoteId);
  if (updateError) {
    return { error: updateError.message };
  }

  await supabase.from("quote_events").insert({
    quote_id: parsed.data.quoteId,
    type: "estado_cambiado",
    data: { from: current.status, to: nextStatus },
    actor_id: profile.id,
  });

  revalidatePath(`/admin/cotizaciones/${parsed.data.quoteId}`);
  revalidatePath("/admin/cotizaciones");

  return { error: null };
}

const recordPaymentSchema = z.object({
  quoteId: z.string().uuid(),
  method: z.enum(["efectivo", "transferencia", "terminal"]),
  amount: z.coerce.number().positive(),
  reference: z.string().trim().max(120).optional(),
});

export async function recordManualPayment(formData: FormData): Promise<{ error: string | null }> {
  const profile = await requireStaff();

  const parsed = recordPaymentSchema.safeParse({
    quoteId: formData.get("quoteId"),
    method: formData.get("method"),
    amount: formData.get("amount"),
    reference: formData.get("reference") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }
  const { quoteId, method, amount, reference } = parsed.data;

  const supabase = await createClient();

  let evidencePath: string | null = null;
  const file = formData.get("evidence");
  if (file instanceof File && file.size > 0) {
    if (!ALLOWED_EVIDENCE_TYPES.includes(file.type)) {
      return { error: "El comprobante debe ser una imagen (jpg, png, webp) o un PDF." };
    }
    if (file.size > MAX_EVIDENCE_BYTES) {
      return { error: "El comprobante debe pesar menos de 8 MB." };
    }
    const path = `payments/${quoteId}/${Date.now()}.${evidenceExtension(file)}`;
    const { error: uploadError } = await supabase.storage
      .from(QUOTE_EVIDENCE_BUCKET)
      .upload(path, file, { contentType: file.type });
    if (uploadError) {
      return { error: uploadError.message };
    }
    evidencePath = path;
  }

  const { error: insertError } = await supabase.from("quote_payments").insert({
    quote_id: quoteId,
    method,
    status: "aprobado",
    amount,
    reference: reference || null,
    evidence_path: evidencePath,
    recorded_by: profile.id,
  });
  if (insertError) {
    return { error: insertError.message };
  }

  const { error: updateError } = await supabase
    .from("quotes")
    .update({ payment_status: "aprobado", updated_at: new Date().toISOString() })
    .eq("id", quoteId);
  if (updateError) {
    return { error: updateError.message };
  }

  await supabase.from("quote_events").insert({
    quote_id: quoteId,
    type: "pago_registrado",
    data: { method, amount, reference: reference ?? null, canal: "manual" },
    actor_id: profile.id,
  });

  revalidatePath(`/admin/cotizaciones/${quoteId}`);
  revalidatePath("/admin/cotizaciones");

  return { error: null };
}

const MAX_EVIDENCE_FILES = 6;

export async function addQuoteEvidence(formData: FormData): Promise<{ error: string | null }> {
  const profile = await requireStaff();

  const quoteId = formData.get("quoteId");
  if (typeof quoteId !== "string" || !z.string().uuid().safeParse(quoteId).success) {
    return { error: "Cotización inválida." };
  }
  const note = formData.get("note");
  const noteText = typeof note === "string" ? note.trim().slice(0, 240) : "";

  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) {
    return { error: "Selecciona al menos una foto o archivo." };
  }
  if (files.length > MAX_EVIDENCE_FILES) {
    return { error: `Sube como máximo ${MAX_EVIDENCE_FILES} archivos a la vez.` };
  }
  for (const file of files) {
    if (!ALLOWED_EVIDENCE_TYPES.includes(file.type)) {
      return { error: "Cada archivo debe ser una imagen (jpg, png, webp) o un PDF." };
    }
    if (file.size > MAX_EVIDENCE_BYTES) {
      return { error: "Cada archivo debe pesar menos de 8 MB." };
    }
  }

  const supabase = await createClient();

  const paths: string[] = [];
  for (const [index, file] of files.entries()) {
    const path = `events/${quoteId}/${Date.now()}-${index}.${evidenceExtension(file)}`;
    const { error: uploadError } = await supabase.storage
      .from(QUOTE_EVIDENCE_BUCKET)
      .upload(path, file, { contentType: file.type });
    if (uploadError) {
      return { error: uploadError.message };
    }
    paths.push(path);
  }

  await supabase.from("quote_events").insert({
    quote_id: quoteId,
    type: "evidencia_agregada",
    data: { paths, note: noteText || null },
    actor_id: profile.id,
  });

  revalidatePath(`/admin/cotizaciones/${quoteId}`);

  return { error: null };
}
