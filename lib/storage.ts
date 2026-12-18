import type { createServiceClient } from "@/lib/supabase/service";

const BUCKET = "product-images";
const EVIDENCE_BUCKET = "quote-evidence";
const CUSTOM_DESIGNS_BUCKET = "quote-designs";

// Tipo estructural, igual al de lib/quotes.ts: sirve tanto para el cliente de
// sesión (lib/supabase/server.ts) como para el de service_role.
type StaffClient = ReturnType<typeof createServiceClient>;

// URL pública determinística (el bucket es público, ver
// supabase/migrations/0002_storage.sql). No requiere llamar a Supabase.
export function productImageUrl(imagePath: string | null): string | null {
  if (!imagePath) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${base}/storage/v1/object/public/${BUCKET}/${imagePath}`;
}

// URL pública del logo o diseño subido por un cliente en el personalizador
// (ver supabase/migrations/0007_product_customization.sql).
export function customDesignUrl(designPath: string | null | undefined): string | null {
  if (!designPath) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${base}/storage/v1/object/public/${CUSTOM_DESIGNS_BUCKET}/${designPath}`;
}

export {
  BUCKET as PRODUCT_IMAGES_BUCKET,
  EVIDENCE_BUCKET as QUOTE_EVIDENCE_BUCKET,
  CUSTOM_DESIGNS_BUCKET as QUOTE_DESIGNS_BUCKET,
};

// El bucket de evidencia es privado (solo panel de empleados, ver
// supabase/migrations/0006_quote_evidence.sql), así que no hay URL pública
// fija: cada vista genera una liga firmada de corta duración.
export async function signedEvidenceUrl(supabase: StaffClient, path: string): Promise<string | null> {
  const { data, error } = await supabase.storage.from(EVIDENCE_BUCKET).createSignedUrl(path, 60 * 60);
  if (error || !data) return null;
  return data.signedUrl;
}
