import { createClient } from "@/lib/supabase/server";
import { isProductInSeasonNow } from "@/lib/seasons";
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
  season?: string | null;
  season_start?: string | null;
  season_end?: string | null;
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

function isMissingSeasonColumnError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "42703" || Boolean(error.message?.includes("season"));
}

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
    season: row.season ?? null,
    season_start: row.season_start ?? null,
    season_end: row.season_end ?? null,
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
    products: (row.products ?? [])
      .map(mapProduct)
      .filter((p) => isProductInSeasonNow(p))
      .sort((a, b) => a.sort_order - b.sort_order),
  };
}

const PUBLIC_CATEGORIES_SELECT_WITH_SEASON = `
  id, name, slug, description, icon, badge, sort_order,
  products (
    id, category_id, name, slug, description, base_price, unit, min_qty, image_path, badge, season, season_start, season_end, sort_order,
    option_groups ( id, name, required, sort_order, options ( id, name, price_delta, sort_order, active ) ),
    volume_tiers ( id, min_qty, discount_pct )
  )
`;

const PUBLIC_CATEGORIES_SELECT_LEGACY = `
  id, name, slug, description, icon, badge, sort_order,
  products (
    id, category_id, name, slug, description, base_price, unit, min_qty, image_path, badge, sort_order,
    option_groups ( id, name, required, sort_order, options ( id, name, price_delta, sort_order, active ) ),
    volume_tiers ( id, min_qty, discount_pct )
  )
`;

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  let { data, error } = await supabase
    .from("categories")
    .select(PUBLIC_CATEGORIES_SELECT_WITH_SEASON)
    .eq("active", true)
    .eq("products.active", true)
    .order("sort_order");

  if (isMissingSeasonColumnError(error)) {
    const fallback = await supabase
      .from("categories")
      .select(PUBLIC_CATEGORIES_SELECT_LEGACY)
      .eq("active", true)
      .eq("products.active", true)
      .order("sort_order");
    data = fallback.data as typeof data;
    error = fallback.error;
  }

  if (error) throw error;

  const categories = (data ?? []) as unknown as CategoryRow[];
  // los productos inactivos de una categoría activa llegan como null por el join filtrado
  return categories
    .map((c) => ({ ...c, products: (c.products ?? []).filter(Boolean) }))
    .map(mapCategory);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  badge: string | null;
  active: boolean;
  sort_order: number;
  product_count: number;
  seasonal_count: number;
};

// Para el panel admin: todas las categorías (incl. inactivas) con conteo de
// productos y cuántos tienen temporada configurada. Requiere sesión de admin.
export async function getAdminCategories(): Promise<AdminCategory[]> {
  const supabase = await createClient();
  let { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, icon, badge, active, sort_order, products(id, season)")
    .order("sort_order");

  if (isMissingSeasonColumnError(error)) {
    const fallback = await supabase
      .from("categories")
      .select("id, name, slug, description, icon, badge, active, sort_order, products(id)")
      .order("sort_order");
    data = fallback.data as typeof data;
    error = fallback.error;
  }

  if (error) throw error;

  return (data ?? []).map((c) => {
    const prods = (c.products as unknown as Array<{ id: string; season?: string | null }>) ?? [];
    return {
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description ?? null,
      icon: c.icon,
      badge: c.badge ?? null,
      active: c.active,
      sort_order: c.sort_order,
      product_count: prods.length,
      seasonal_count: prods.filter((p) => Boolean(p.season?.trim())).length,
    };
  });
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
  season: string | null;
  season_start: string | null;
  season_end: string | null;
  sort_order: number;
  active: boolean;
};

// Productos de una categoría para el panel admin (incl. inactivos y fuera de temporada).
export async function getAdminProductsByCategorySlug(
  slug: string
): Promise<{
  category: { id: string; name: string; slug: string; description: string | null; icon: string | null };
  products: AdminProduct[];
  seasonsSupported: boolean;
} | null> {
  const supabase = await createClient();
  const { data: category, error: categoryError } = await supabase
    .from("categories")
    .select("id, name, slug, description, icon")
    .eq("slug", slug)
    .single();

  if (categoryError || !category) return null;

  let seasonsSupported = true;
  let { data, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, description, base_price, unit, min_qty, image_path, badge, season, season_start, season_end, sort_order, active"
    )
    .eq("category_id", category.id)
    .order("sort_order");

  if (isMissingSeasonColumnError(error)) {
    seasonsSupported = false;
    const fallback = await supabase
      .from("products")
      .select("id, name, slug, description, base_price, unit, min_qty, image_path, badge, sort_order, active")
      .eq("category_id", category.id)
      .order("sort_order");
    data = fallback.data as typeof data;
    error = fallback.error;
  }

  if (error) throw error;

  return {
    category,
    seasonsSupported,
    products: (data ?? []).map((p) => {
      const row = p as Record<string, unknown>;
      return {
        id: String(row.id),
        name: String(row.name),
        slug: String(row.slug),
        description: (row.description as string | null) ?? null,
        base_price: Number(row.base_price),
        unit: String(row.unit),
        min_qty: Number(row.min_qty),
        image_path: (row.image_path as string | null) ?? null,
        badge: (row.badge as string | null) ?? null,
        season: (row.season as string | null) ?? null,
        season_start: (row.season_start as string | null) ?? null,
        season_end: (row.season_end as string | null) ?? null,
        sort_order: Number(row.sort_order),
        active: Boolean(row.active),
      };
    }),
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
