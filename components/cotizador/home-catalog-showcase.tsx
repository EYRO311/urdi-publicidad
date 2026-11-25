"use client";

import { useMemo, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { ArrowRight, ArrowUpDown, CalendarRange, Check, Sparkles } from "lucide-react";
import { ProductCard } from "./product-card";
import { CategoryIcon } from "./category-icon";
import {
  PUBLIC_SORT_LABELS,
  sortPublicProducts,
  type PublicSortOption,
} from "@/lib/seasons";
import type { Category, Product, VolumeTier } from "@/lib/types";

type ShowcaseTab = "featured" | "seasonal" | string;

type FlattenedProduct = Product & {
  categoryName: string;
  categorySlug: string;
};

function runWithViewTransition(update: () => void) {
  if (
    typeof document !== "undefined" &&
    "startViewTransition" in document &&
    typeof document.startViewTransition === "function"
  ) {
    document.startViewTransition(() => {
      flushSync(update);
    });
  } else {
    update();
  }
}

export function HomeCatalogShowcase({
  categories,
  generalTiers,
}: {
  categories: Category[];
  generalTiers: VolumeTier[];
}) {
  const allProducts = useMemo<FlattenedProduct[]>(
    () =>
      categories.flatMap((category) =>
        category.products.map((product) => ({
          ...product,
          categoryName: category.name,
          categorySlug: category.slug,
        }))
      ),
    [categories]
  );

  const seasonalProducts = useMemo(
    () => allProducts.filter((p) => Boolean(p.season?.trim())),
    [allProducts]
  );

  // Selección de destacados: prioriza productos con etiqueta o temporada y un representante de cada categoría.
  const featuredProducts = useMemo(() => {
    const picked: FlattenedProduct[] = [];
    const seen = new Set<string>();

    const add = (item: FlattenedProduct) => {
      if (seen.has(item.id)) return;
      seen.add(item.id);
      picked.push(item);
    };

    for (const p of allProducts) {
      if (p.badge || p.season?.trim()) add(p);
    }
    for (const category of categories) {
      const first = category.products[0];
      if (first) {
        add({ ...first, categoryName: category.name, categorySlug: category.slug });
      }
    }
    return picked.slice(0, 6);
  }, [allProducts, categories]);

  const [activeTab, setActiveTab] = useState<ShowcaseTab>("featured");
  const [sortBy, setSortBy] = useState<PublicSortOption>("featured");
  const [statusMessage, setStatusMessage] = useState("");

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === activeTab) ?? null,
    [categories, activeTab]
  );

  const displayedProducts = useMemo(() => {
    let base: FlattenedProduct[];
    if (activeTab === "featured") {
      base = featuredProducts;
    } else if (activeTab === "seasonal") {
      base = seasonalProducts;
    } else if (activeCategory) {
      base = activeCategory.products.map((p) => ({
        ...p,
        categoryName: activeCategory.name,
        categorySlug: activeCategory.slug,
      }));
    } else {
      base = featuredProducts;
    }
    return sortPublicProducts(base, sortBy);
  }, [activeTab, activeCategory, featuredProducts, seasonalProducts, sortBy]);

  function handleTabSelect(nextTab: ShowcaseTab, label: string) {
    runWithViewTransition(() => {
      setActiveTab(nextTab);
    });
    setStatusMessage(`Mostrando ${label}.`);
  }

  function handleSortChange(nextSort: PublicSortOption) {
    runWithViewTransition(() => {
      setSortBy(nextSort);
    });
    setStatusMessage(`Ordenado por ${PUBLIC_SORT_LABELS[nextSort].toLowerCase()}.`);
  }

  if (allProducts.length === 0) return null;

  return (
    <section id="catalogo" className="py-12">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-1.5 text-[13px] font-bold tracking-[0.08em] text-primary uppercase">
            Cotiza directo
          </div>
          <h2 className="font-heading text-[1.9rem] leading-tight font-extrabold sm:text-[2.2rem]">
            Productos listos para personalizar
          </h2>
          <p className="mt-1.5 max-w-[54ch] text-sm text-muted-foreground sm:text-base">
            Elige acabados y cantidad aquí mismo para agregar a tu cotización o explora cada categoría
            completa.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <label
            htmlFor="home-product-sort"
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground"
          >
            <ArrowUpDown className="size-3.5 text-primary" />
            Ordenar:
          </label>
          <select
            id="home-product-sort"
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value as PublicSortOption)}
            className="h-9 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
          >
            <option value="featured">{PUBLIC_SORT_LABELS.featured}</option>
            {seasonalProducts.length > 0 && (
              <option value="season">{PUBLIC_SORT_LABELS.season}</option>
            )}
            <option value="price_asc">{PUBLIC_SORT_LABELS.price_asc}</option>
            <option value="price_desc">{PUBLIC_SORT_LABELS.price_desc}</option>
            <option value="name_asc">{PUBLIC_SORT_LABELS.name_asc}</option>
          </select>
        </div>
      </div>

      {/* Fila única desplazable de colecciones/categorías con indicador accesible */}
      <div
        role="group"
        aria-label="Filtrar productos por categoría"
        className="mb-6 flex snap-x snap-proximity items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <button
          type="button"
          aria-pressed={activeTab === "featured"}
          onClick={() => handleTabSelect("featured", "productos destacados")}
          className={`flex shrink-0 snap-start items-center gap-1.5 rounded-full border-2 px-4 py-2 text-sm font-semibold transition ${
            activeTab === "featured"
              ? "border-deep bg-deep text-lime"
              : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
          }`}
        >
          {activeTab === "featured" ? <Check className="size-3.5" /> : <Sparkles className="size-3.5" />}
          Destacados
        </button>

        {seasonalProducts.length > 0 && (
          <button
            type="button"
            aria-pressed={activeTab === "seasonal"}
            onClick={() => handleTabSelect("seasonal", "productos de temporada")}
            className={`flex shrink-0 snap-start items-center gap-1.5 rounded-full border-2 px-4 py-2 text-sm font-semibold transition ${
              activeTab === "seasonal"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-primary/30 bg-soft text-accent-foreground hover:border-primary"
            }`}
          >
            {activeTab === "seasonal" ? (
              <Check className="size-3.5" />
            ) : (
              <CalendarRange className="size-3.5" />
            )}
            Temporada ({seasonalProducts.length})
          </button>
        )}

        {categories
          .filter((c) => c.products.length > 0)
          .map((category) => {
            const selected = activeTab === category.slug;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={selected}
                onClick={() => handleTabSelect(category.slug, category.name)}
                className={`flex shrink-0 snap-start items-center gap-1.5 rounded-full border-2 px-4 py-2 text-sm font-semibold transition ${
                  selected
                    ? "border-deep bg-deep text-lime"
                    : "border-border bg-card text-foreground hover:border-primary/50"
                }`}
              >
                {selected ? (
                  <Check className="size-3.5" />
                ) : (
                  <CategoryIcon name={category.icon} className="size-3.5" />
                )}
                {category.name}
              </button>
            );
          })}
      </div>

      <p role="status" className="sr-only">
        {statusMessage}
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {displayedProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            categoryName={product.categoryName}
            generalTiers={generalTiers}
          />
        ))}
      </div>

      {activeCategory && (
        <div className="mt-6 flex justify-center">
          <Link
            href={`/categoria/${activeCategory.slug}`}
            className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-5 py-3 text-sm font-bold text-accent-foreground transition hover:border-primary hover:bg-soft"
          >
            Ver página completa de {activeCategory.name} <ArrowRight className="size-4" />
          </Link>
        </div>
      )}
    </section>
  );
}
