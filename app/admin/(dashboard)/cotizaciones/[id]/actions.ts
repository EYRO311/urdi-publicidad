"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";

async function requireStaff() {
  const profile = await getCurrentProfile();
  if (!profile) throw new Error("No autorizado.");
  return profile;
}

const updateStatusSchema = z.object({
  quoteId: z.string().uuid(),
  status: z.enum(["nueva", "enviada", "aceptada", "rechazada"]),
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
