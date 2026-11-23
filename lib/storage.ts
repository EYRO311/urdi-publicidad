const BUCKET = "product-images";

// URL pública determinística (el bucket es público, ver
// supabase/migrations/0002_storage.sql). No requiere llamar a Supabase.
export function productImageUrl(imagePath: string | null): string | null {
  if (!imagePath) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${base}/storage/v1/object/public/${BUCKET}/${imagePath}`;
}

export { BUCKET as PRODUCT_IMAGES_BUCKET };
