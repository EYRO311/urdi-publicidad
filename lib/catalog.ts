import { createClient } from "@/lib/supabase/server";
import type { Category, Product, VolumeTier } from "@/lib/types";

// Lecturas públicas del catálogo (RLS solo permite active = true para anon).
// select anidado de Supabase: product -> option_groups -> options, y
// product -> volume_tiers propias; las generales (product_id null) se piden
// aparte porque no cuelgan de ningún producto.

type ProductRow = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  base_price: number;
  unit: string;
  min_qty: number;
  image_path: string | null;
  badge: string | null;
  sort_order: number;
  option_groups: Array<{
    id: string;
    name: string;
    required: boolean;
    sort_order: number;
    options: Array<{ id: string; name: string; price_delta: number; sort_order: number }>;
  }> | null;
  volume_tiers: Array<{ id: string; min_qty: number; discount_pct: number }> | null;
};

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  badge: string | null;
  sort_order: number;
  products: ProductRow[] | null;
};

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    category_id: row.category_id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    base_price: Number(row.base_price),
    unit: row.unit,
    min_qty: row.min_qty,
    image_path: row.image_path,
    badge: row.badge,
    sort_order: row.sort_order,
    option_groups: (row.option_groups ?? [])
      .map((g) => ({
        ...g,
        options: [...g.options].sort((a, b) => a.sort_order - b.sort_order),
      }))
      .sort((a, b) => a.sort_order - b.sort_order),
    volume_tiers: (row.volume_tiers ?? []).map((t) => ({ ...t, discount_pct: Number(t.discount_pct) })),
  };
}

function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    icon: row.icon,
    badge: row.badge,
    sort_order: row.sort_order,
    products: (row.products ?? []).map(mapProduct).sort((a, b) => a.sort_order - b.sort_order),
  };
}

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select(
      `id, name, slug, description, icon, badge, sort_order,
       products (
         id, category_id, name, slug, description, base_price, unit, min_qty, image_path, badge, sort_order,
         option_groups ( id, name, required, sort_order, options ( id, name, price_delta, sort_order, active ) ),
         volume_tiers ( id, min_qty, discount_pct )
       )`
    )
    .eq("active", true)
    .eq("products.active", true)
    .order("sort_order");

  if (error) throw error;

  const categories = (data ?? []) as unknown as CategoryRow[];
  // los productos inactivos de una categoría activa llegan como null por el join filtrado
  return categories.map((c) => ({ ...c, products: (c.products ?? []).filter(Boolean) })).map(mapCategory);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  active: boolean;
  sort_order: number;
  product_count: number;
};

// Para el panel admin: todas las categorías (incl. inactivas) con conteo de
// productos. Requiere sesión de admin; RLS (categories_write_admin) es quien
// realmente permite ver las inactivas.
export async function getAdminCategories(): Promise<AdminCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, active, sort_order, products(count)")
    .order("sort_order");

  if (error) throw error;

  return (data ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    active: c.active,
    sort_order: c.sort_order,
    product_count: (c.products as unknown as Array<{ count: number }>)[0]?.count ?? 0,
  }));
}

export type AdminProduct = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  base_price: number;
  unit: string;
  min_qty: number;
  image_path: string | null;
  badge: string | null;
  sort_order: number;
  active: boolean;
};

// Productos de una categoría para el panel admin (incl. inactivos).
export async function getAdminProductsByCategorySlug(
  slug: string
): Promise<{ category: { id: string; name: string; slug: string }; products: AdminProduct[] } | null> {
  const supabase = await createClient();
  const { data: category, error: categoryError } = await supabase
    .from("categories")
    .select("id, name, slug")
    .eq("slug", slug)
    .single();

  if (categoryError || !category) return null;

  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, description, base_price, unit, min_qty, image_path, badge, sort_order, active"
    )
    .eq("category_id", category.id)
    .order("sort_order");

  if (error) throw error;

  return {
    category,
    products: (data ?? []).map((p) => ({ ...p, base_price: Number(p.base_price) })),
  };
}

export async function getGeneralVolumeTiers(): Promise<VolumeTier[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("volume_tiers")
    .select("id, min_qty, discount_pct")
    .is("product_id", null)
    .order("min_qty");

  if (error) throw error;
  return (data ?? []).map((t) => ({ ...t, discount_pct: Number(t.discount_pct) }));
}
