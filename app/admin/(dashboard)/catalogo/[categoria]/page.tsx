import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ChevronLeft, ExternalLink } from "lucide-react";
import { getAdminProductsByCategorySlug } from "@/lib/catalog";
import { CategoryIcon } from "@/components/cotizador/category-icon";
import { ProductList } from "./product-list";

export default async function AdminCategoryProductsPage({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  const { categoria } = await params;
  const result = await getAdminProductsByCategorySlug(categoria);

  if (!result) notFound();

  const { category, products, seasonsSupported } = result;
  const activeCount = products.filter((p) => p.active).length;
  const seasonalCount = products.filter((p) => Boolean(p.season?.trim())).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Link
            href="/admin/catalogo"
            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-bold text-accent-foreground transition hover:border-brand hover:bg-soft"
          >
            <ChevronLeft className="size-3.5" /> Catálogo
          </Link>
          <span>/</span>
          <span className="font-semibold text-foreground">{category.name}</span>
        </div>

        <Link
          href={`/categoria/${category.slug}`}
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-cyan/35 bg-card px-3.5 py-1 text-xs font-bold text-cyan-foreground transition hover:border-cyan hover:bg-cyan-soft/55"
        >
          Ver en tienda <ExternalLink className="size-3.5" />
        </Link>
      </div>

      {/* Encabezado de categoría en --deep + --cyan + --lime */}
      <section className="rounded-[24px] bg-deep p-6 text-deep-foreground shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid size-13 shrink-0 place-items-center rounded-2xl bg-cyan/20 text-cyan">
              <CategoryIcon name={category.icon} className="size-6" />
            </span>
            <div>
              <span className="text-[11px] font-bold tracking-[0.08em] text-lime uppercase">
                Categoría del catálogo
              </span>
              <h1 className="font-heading text-2xl leading-tight font-extrabold sm:text-3xl">
                {category.name}
              </h1>
              {category.description && (
                <p className="mt-1 max-w-[54ch] text-sm text-deep-foreground/80">
                  {category.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold">
              {activeCount}/{products.length} activos
            </span>
            <span className="rounded-full bg-coral/90 px-3 py-1 text-xs font-bold text-white">
              {seasonalCount} de temporada
            </span>
          </div>
        </div>
      </section>

      {!seasonsSupported && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-400/50 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">Migración pendiente para opciones de temporada</p>
            <p className="mt-0.5 text-xs opacity-90">
              Ejecuta <code className="font-mono font-semibold">supabase/migrations/0003_product_seasons.sql</code>{" "}
              en tu proyecto de Supabase para habilitar el guardado de temporadas y fechas de vigencia.
            </p>
          </div>
        </div>
      )}

      <ProductList
        categoryId={category.id}
        categorySlug={category.slug}
        products={products}
      />
    </div>
  );
}
