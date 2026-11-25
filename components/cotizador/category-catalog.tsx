"use client";

import { useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowUpDown, CalendarRange, Sparkles } from "lucide-react";
import { ProductCard } from "./product-card";
import { CategoryIcon } from "./category-icon";
import {
  PUBLIC_SORT_LABELS,
  getSeasonMeta,
  sortPublicProducts,
  type PublicSortOption,
} from "@/lib/seasons";
import type { Category, VolumeTier } from "@/lib/types";

type SeasonFilter = "all" | "seasonal" | "year_round" | string;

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

export function CategoryCatalog({
  category,
  generalTiers,
  initialSeason,
}: {
  category: Category;
  generalTiers: VolumeTier[];
  initialSeason?: string;
}) {
  const presentSeasons = useMemo(() => {
    const seen = new Set<string>();
    for (const p of category.products) {
      if (p.season?.trim()) seen.add(p.season.trim());
    }
    return Array.from(seen);
  }, [category.products]);

  const hasSeasonal = presentSeasons.length > 0;

  const [seasonFilter, setSeasonFilter] = useState<SeasonFilter>(() => {
    if (initialSeason && presentSeasons.includes(initialSeason)) {
      return initialSeason;
    }
    if (initialSeason === "seasonal" && hasSeasonal) {
      return "seasonal";
    }
    return "all";
  });
  const [sortBy, setSortBy] = useState<PublicSortOption>("featured");
  const [statusMessage, setStatusMessage] = useState("");

  const displayedProducts = useMemo(() => {
    const filtered = category.products.filter((p) => {
      if (seasonFilter === "all") return true;
      if (seasonFilter === "seasonal") return Boolean(p.season?.trim());
      if (seasonFilter === "year_round") return !p.season?.trim();
      return p.season?.trim() === seasonFilter;
    });
    return sortPublicProducts(filtered, sortBy);
  }, [category.products, seasonFilter, sortBy]);

  function handleSortChange(nextSort: PublicSortOption) {
    runWithViewTransition(() => {
      setSortBy(nextSort);
    });
    setStatusMessage(
      `Ordenado por ${PUBLIC_SORT_LABELS[nextSort].toLowerCase()}, ${displayedProducts.length} producto${displayedProducts.length === 1 ? "" : "s"}.`
    );
  }

  function handleSeasonChange(nextFilter: SeasonFilter) {
    runWithViewTransition(() => {
      setSeasonFilter(nextFilter);
    });
    const nextCount = category.products.filter((p) => {
      if (nextFilter === "all") return true;
      if (nextFilter === "seasonal") return Boolean(p.season?.trim());
      if (nextFilter === "year_round") return !p.season?.trim();
      return p.season?.trim() === nextFilter;
    }).length;
    const label =
      nextFilter === "all"
        ? "todos los productos"
        : nextFilter === "seasonal"
          ? "productos de temporada"
          : nextFilter === "year_round"
            ? "productos de todo el año"
            : getSeasonMeta(nextFilter)?.label ?? nextFilter;
    setStatusMessage(
      `Mostrando ${label}: ${nextCount} producto${nextCount === 1 ? "" : "s"}.`
    );
  }

  if (category.products.length === 0) {
    return (
      <div className="rounded-[22px] border border-dashed border-border bg-card p-10 text-center">
        <Sparkles className="mx-auto size-7 text-primary/50" />
        <p className="mt-2 font-heading text-lg font-bold">
          Aún no hay productos disponibles en esta categoría
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Escríbenos por WhatsApp y con gusto te cotizamos lo que necesitas.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Barra de filtros de temporada y selector de orden en pantalla */}
      <div className="flex flex-col gap-3 rounded-[20px] border border-border bg-card p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {hasSeasonal ? (
            <>
              <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">
                <CalendarRange className="size-3.5 text-primary" /> Temporada:
              </span>
              <button
                type="button"
                onClick={() => handleSeasonChange("all")}
                aria-pressed={seasonFilter === "all"}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  seasonFilter === "all"
                    ? "border-deep bg-deep text-lime"
                    : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
                }`}
              >
                Todos ({category.products.length})
              </button>
              <button
                type="button"
                onClick={() => handleSeasonChange("seasonal")}
                aria-pressed={seasonFilter === "seasonal"}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  seasonFilter === "seasonal"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-soft/60 text-accent-foreground hover:border-primary/60"
                }`}
              >
                De temporada
              </button>
              {presentSeasons.map((key) => {
                const meta = getSeasonMeta(key);
                if (!meta) return null;
                const active = seasonFilter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSeasonChange(active ? "all" : key)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:border-primary/50"
                    }`}
                  >
                    <CategoryIcon name={meta.icon} className="size-3" />
                    {meta.shortLabel}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleSeasonChange("year_round")}
                aria-pressed={seasonFilter === "year_round"}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  seasonFilter === "year_round"
                    ? "border-deep bg-deep text-lime"
                    : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
                }`}
              >
                Todo el año
              </button>
            </>
          ) : (
            <span className="text-sm font-medium text-muted-foreground">
              {displayedProducts.length} producto{displayedProducts.length === 1 ? "" : "s"}{" "}
              disponible{displayedProducts.length === 1 ? "" : "s"}
            </span>
          )}
        </div>

        {/* Control para cambiar el orden en pantalla */}
        <div className="flex shrink-0 items-center gap-2">
          <label
            htmlFor="public-product-sort"
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground"
          >
            <ArrowUpDown className="size-3.5 text-primary" />
            Ordenar:
          </label>
          <select
            id="public-product-sort"
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value as PublicSortOption)}
            className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
          >
            <option value="featured">{PUBLIC_SORT_LABELS.featured}</option>
            {hasSeasonal && <option value="season">{PUBLIC_SORT_LABELS.season}</option>}
            <option value="price_asc">{PUBLIC_SORT_LABELS.price_asc}</option>
            <option value="price_desc">{PUBLIC_SORT_LABELS.price_desc}</option>
            <option value="name_asc">{PUBLIC_SORT_LABELS.name_asc}</option>
          </select>
        </div>
      </div>

      <p role="status" className="sr-only">
        {statusMessage}
      </p>

      {displayedProducts.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={category.name}
              generalTiers={generalTiers}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[22px] border border-dashed border-border bg-card p-8 text-center">
          <p className="font-heading text-base font-bold">
            No hay productos en esta temporada
          </p>
          <button
            type="button"
            onClick={() => handleSeasonChange("all")}
            className="mt-3 inline-flex items-center rounded-xl bg-soft px-3.5 py-2 text-xs font-bold text-accent-foreground hover:bg-primary hover:text-primary-foreground"
          >
            Ver todos los productos
          </button>
        </div>
      )}
    </div>
  );
}
