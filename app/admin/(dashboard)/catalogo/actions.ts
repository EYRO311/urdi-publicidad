"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/storage";

async function requireAdmin() {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") {
    throw new Error("No autorizado.");
  }
  return profile;
}

function revalidateCatalog(categorySlug?: string) {
  revalidatePath("/admin/catalogo");
  if (categorySlug) {
    revalidatePath(`/admin/catalogo/${categorySlug}`);
    revalidatePath(`/categoria/${categorySlug}`);
  }
  revalidatePath("/");
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "item"
  );
}

const optionalIsoDate = z
  .string()
  .trim()
  .refine((val) => val === "" || /^\d{4}-\d{2}-\d{2}$/.test(val), {
    message: "Formato de fecha inválido (usa AAAA-MM-DD).",
  })
  .transform((val) => (val === "" ? null : val))
  .nullable()
  .optional();

const productBaseFields = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio."),
  description: z.string().trim().max(500).optional().nullable(),
  base_price: z.coerce.number().min(0, "El precio no puede ser negativo."),
  unit: z.string().trim().min(1, "La unidad es obligatoria."),
  min_qty: z.coerce.number().int().min(1, "El mínimo debe ser al menos 1."),
  badge: z.string().trim().max(40).optional().nullable(),
  season: z.string().trim().max(60).optional().nullable(),
  season_start: optionalIsoDate,
  season_end: optionalIsoDate,
});

function validateSeasonDates(data: {
  season?: string | null;
  season_start?: string | null;
  season_end?: string | null;
}): string | null {
  if (data.season_start && data.season_end && data.season_end < data.season_start) {
    return "La fecha de fin debe ser igual o posterior a la de inicio.";
  }
  return null;
}

function formatDbError(error: { code?: string; message: string }): string {
  if (error.code === "42703" || error.message.includes("season")) {
    return "Falta aplicar la migración 0003_product_seasons.sql en Supabase para guardar opciones de temporada.";
  }
  return error.message;
}

const updateProductSchema = productBaseFields.extend({
  productId: z.string().uuid(),
  categorySlug: z.string().min(1),
});

export async function updateProduct(formData: FormData) {
  await requireAdmin();

  const rawSeason = String(formData.get("season") ?? "").trim() || null;
  const parsed = updateProductSchema.safeParse({
    productId: formData.get("productId"),
    categorySlug: formData.get("categorySlug"),
    name: formData.get("name"),
    description: formData.get("description") || null,
    base_price: formData.get("base_price"),
    unit: formData.get("unit"),
    min_qty: formData.get("min_qty"),
    badge: formData.get("badge") || null,
    season: rawSeason,
    season_start: rawSeason ? String(formData.get("season_start") ?? "") : null,
    season_end: rawSeason ? String(formData.get("season_end") ?? "") : null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const dateError = validateSeasonDates(parsed.data);
  if (dateError) return { error: dateError };

  const { productId, categorySlug, ...fields } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from("products").update(fields).eq("id", productId);

  if (error) return { error: formatDbError(error) };

  revalidateCatalog(categorySlug);
  return { error: null };
}

const createProductSchema = productBaseFields.extend({
  categoryId: z.string().uuid(),
  categorySlug: z.string().min(1),
});

export async function createProduct(formData: FormData) {
  await requireAdmin();

  const rawSeason = String(formData.get("season") ?? "").trim() || null;
  const parsed = createProductSchema.safeParse({
    categoryId: formData.get("categoryId"),
    categorySlug: formData.get("categorySlug"),
    name: formData.get("name"),
    description: formData.get("description") || null,
    base_price: formData.get("base_price"),
    unit: formData.get("unit"),
    min_qty: formData.get("min_qty"),
    badge: formData.get("badge") || null,
    season: rawSeason,
    season_start: rawSeason ? String(formData.get("season_start") ?? "") : null,
    season_end: rawSeason ? String(formData.get("season_end") ?? "") : null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const dateError = validateSeasonDates(parsed.data);
  if (dateError) return { error: dateError };

  const { categoryId, categorySlug, ...fields } = parsed.data;
  const supabase = await createClient();

  const { data: last } = await supabase
    .from("products")
    .select("sort_order")
    .eq("category_id", categoryId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const sort_order = (last?.sort_order ?? 0) + 10;
  const baseSlug = slugify(fields.name);

  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = attempt === 0 ? baseSlug : `${baseSlug}-${attempt + 1}`;
    const { error } = await supabase
      .from("products")
      .insert({ category_id: categoryId, slug, sort_order, ...fields });

    if (!error) {
      revalidateCatalog(categorySlug);
      return { error: null };
    }
    if (error.code !== "23505") {
      return { error: formatDbError(error) };
    }
  }

  return { error: "No se pudo generar un identificador único para el producto." };
}

export async function toggleProductActive(productId: string, categorySlug: string, active: boolean) {
  await requireAdmin();

  const supabase = await createClient();
  const { error } = await supabase.from("products").update({ active }).eq("id", productId);
  if (error) throw new Error(error.message);

  revalidateCatalog(categorySlug);
}

const reorderProductsSchema = z.object({
  categoryId: z.string().uuid(),
  categorySlug: z.string().min(1),
  orderedIds: z.array(z.string().uuid()).min(1),
});

export async function reorderProducts(
  categoryId: string,
  categorySlug: string,
  orderedIds: string[]
) {
  await requireAdmin();

  const parsed = reorderProductsSchema.safeParse({ categoryId, categorySlug, orderedIds });
  if (!parsed.success) {
    return { error: "Lista de orden inválida." };
  }

  const supabase = await createClient();
  const updates = parsed.data.orderedIds.map((id, index) =>
    supabase
      .from("products")
      .update({ sort_order: (index + 1) * 10 })
      .eq("id", id)
      .eq("category_id", parsed.data.categoryId)
  );

  const results = await Promise.all(updates);
  const firstError = results.find((r) => r.error)?.error;
  if (firstError) {
    return { error: firstError.message };
  }

  revalidateCatalog(parsed.data.categorySlug);
  return { error: null };
}

export async function moveProduct(
  productId: string,
  categoryId: string,
  categorySlug: string,
  direction: "up" | "down"
) {
  await requireAdmin();
  const supabase = await createClient();

  const { data: products, error } = await supabase
    .from("products")
    .select("id, sort_order")
    .eq("category_id", categoryId)
    .order("sort_order");

  if (error) throw new Error(error.message);

  const list = (products ?? []).map((p) => p.id);
  const index = list.indexOf(productId);
  const swapIndex = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || swapIndex < 0 || swapIndex >= list.length) return;

  const next = [...list];
  [next[index], next[swapIndex]] = [next[swapIndex], next[index]];

  const result = await reorderProducts(categoryId, categorySlug, next);
  if (result.error) throw new Error(result.error);
}

const imageSchema = z.object({
  productId: z.string().uuid(),
  categorySlug: z.string().min(1),
});

export async function uploadProductImage(formData: FormData) {
  await requireAdmin();

  const parsed = imageSchema.safeParse({
    productId: formData.get("productId"),
    categorySlug: formData.get("categorySlug"),
  });
  if (!parsed.success) return { error: "Datos inválidos." };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Selecciona una imagen." };
  }
  if (!file.type.startsWith("image/")) {
    return { error: "El archivo debe ser una imagen." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { error: "La imagen debe pesar menos de 5 MB." };
  }

  const { productId, categorySlug } = parsed.data;
  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${productId}/${Date.now()}.${extension}`;

  const supabase = await createClient();

  const { data: current } = await supabase
    .from("products")
    .select("image_path")
    .eq("id", productId)
    .single();

  const { error: uploadError } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(path, file, { contentType: file.type });

  if (uploadError) return { error: uploadError.message };

  const { error: updateError } = await supabase
    .from("products")
    .update({ image_path: path })
    .eq("id", productId);

  if (updateError) return { error: updateError.message };

  if (current?.image_path) {
    await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([current.image_path]);
  }

  revalidateCatalog(categorySlug);
  return { error: null };
}

const createCategorySchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio."),
  description: z.string().trim().max(300).optional().nullable(),
  badge: z.string().trim().max(40).optional().nullable(),
  icon: z.string().trim().max(40).optional().nullable(),
});

export async function createCategory(formData: FormData) {
  await requireAdmin();

  const parsed = createCategorySchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || null,
    badge: formData.get("badge") || null,
    icon: formData.get("icon") || null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos.", slug: null };
  }

  const supabase = await createClient();

  const { data: last } = await supabase
    .from("categories")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const sort_order = (last?.sort_order ?? 0) + 10;
  const baseSlug = slugify(parsed.data.name);

  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = attempt === 0 ? baseSlug : `${baseSlug}-${attempt + 1}`;
    const { error } = await supabase.from("categories").insert({
      name: parsed.data.name,
      description: parsed.data.description,
      badge: parsed.data.badge,
      icon: parsed.data.icon,
      slug,
      sort_order,
    });

    if (!error) {
      revalidateCatalog();
      return { error: null, slug };
    }
    if (error.code !== "23505") {
      return { error: error.message, slug: null };
    }
  }

  return { error: "No se pudo generar un identificador único para la categoría.", slug: null };
}

export async function toggleCategoryActive(categoryId: string, active: boolean) {
  await requireAdmin();

  const idParsed = z.string().uuid().safeParse(categoryId);
  if (!idParsed.success) throw new Error("Categoría inválida.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .update({ active })
    .eq("id", idParsed.data);

  if (error) throw new Error(error.message);

  revalidateCatalog();
}

const reorderCategoriesSchema = z.array(z.string().uuid()).min(1);

export async function reorderCategories(orderedIds: string[]) {
  await requireAdmin();

  const parsed = reorderCategoriesSchema.safeParse(orderedIds);
  if (!parsed.success) {
    return { error: "Lista de categorías inválida." };
  }

  const supabase = await createClient();
  const updates = parsed.data.map((id, index) =>
    supabase
      .from("categories")
      .update({ sort_order: (index + 1) * 10 })
      .eq("id", id)
  );

  const results = await Promise.all(updates);
  const firstError = results.find((r) => r.error)?.error;
  if (firstError) {
    return { error: firstError.message };
  }

  revalidateCatalog();
  return { error: null };
}
