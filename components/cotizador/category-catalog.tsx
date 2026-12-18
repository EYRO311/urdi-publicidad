"use client";

import { useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowUpDown, CalendarRange, Check, Search, Sparkles, X } from "lucide-react";
import { ProductCard } from "./product-card";
import { CategoryIcon } from "./category-icon";
import { useCart } from "./cart-context";
import {
  PUBLIC_SORT_LABELS,
  getSeasonMeta,
  sortPublicProducts,
  type PublicSortOption,
} from "@/lib/seasons";
import type { CartLine, Category, VolumeTier } from "@/lib/types";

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
  onAdd,
}: {
  category: Category;
  generalTiers: VolumeTier[];
  initialSeason?: string;
  // Para el sitio público, usa el carrito compartido (useCart). El panel de
  // admin ("crear propuesta" para clientes de mostrador) pasa su propio
  // manejador para no mezclar esa cotización con el carrito del navegador.
  onAdd?: (line: Omit<CartLine, "id">) => void;
}) {
  const cart = useCart();
  const addLine = onAdd ?? cart.addLine;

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
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<PublicSortOption>("featured");
  const [statusMessage, setStatusMessage] = useState("");

  const displayedProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = category.products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !(p.description ?? "").toLowerCase().includes(q)) {
        return false;
      }
      if (seasonFilter === "all") return true;
      if (seasonFilter === "seasonal") return Boolean(p.season?.trim());
      if (seasonFilter === "year_round") return !p.season?.trim();
      return p.season?.trim() === seasonFilter;
    });
    return sortPublicProducts(filtered, sortBy);
  }, [category.products, query, seasonFilter, sortBy]);

  const isFiltered = query.trim() !== "" || seasonFilter !== "all";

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
      <div className="rounded-[24px] border border-dashed border-border bg-card p-10 text-center">
        <Sparkles className="mx-auto size-7 text-cyan" />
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
      {/* Barra unificada de búsqueda, filtros de temporada y orden en pantalla */}
      <div className="flex flex-col gap-3 rounded-[22px] border border-border bg-soft/40 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-cyan" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Buscar en ${category.name.toLowerCase()}...`}
              aria-label={`Buscar en ${category.name}`}
              className="h-10 w-full rounded-full border-2 border-border bg-card pr-8 pl-10 text-sm font-medium text-foreground transition outline-none placeholder:text-muted-foreground focus:border-cyan focus:ring-3 focus:ring-cyan/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Limpiar búsqueda"
                className="absolute top-1/2 right-2.5 grid size-5.5 -translate-y-1/2 place-items-center rounded-full bg-soft text-muted-foreground hover:bg-coral-soft hover:text-coral-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2 rounded-full border-2 border-border bg-card py-0.5 pr-1 pl-3.5 transition focus-within:border-brand">
            <label
              htmlFor="public-product-sort"
              className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground"
            >
              <ArrowUpDown className="size-3.5 text-brand" />
              Ordenar:
            </label>
            <select
              id="public-product-sort"
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value as PublicSortOption)}
              className="urdi-select h-8.5 rounded-full bg-transparent pl-1 text-xs font-bold text-foreground outline-none"
            >
              <option value="featured">{PUBLIC_SORT_LABELS.featured}</option>
              {hasSeasonal && <option value="season">{PUBLIC_SORT_LABELS.season}</option>}
              <option value="price_asc">{PUBLIC_SORT_LABELS.price_asc}</option>
              <option value="price_desc">{PUBLIC_SORT_LABELS.price_desc}</option>
              <option value="name_asc">{PUBLIC_SORT_LABELS.name_asc}</option>
            </select>
          </div>
        </div>

        {hasSeasonal && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-border/80 pt-3">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">
              <CalendarRange className="size-3.5 text-coral" /> Temporada:
            </span>
            <button
              type="button"
              onClick={() => handleSeasonChange("all")}
              aria-pressed={seasonFilter === "all"}
              className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-bold transition active:scale-[0.98] ${seasonFilter === "all"
                  ? "border-deep bg-deep text-lime shadow-xs"
                  : "border-transparent bg-card text-muted-foreground hover:border-cyan/60 hover:bg-cyan-soft/45 hover:text-foreground"
                }`}
            >
              {seasonFilter === "all" && <Check className="size-3 stroke-[2.5]" />}
              Todos ({category.products.length})
            </button>
            <button
              type="button"
              onClick={() => handleSeasonChange("seasonal")}
              aria-pressed={seasonFilter === "seasonal"}
              className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-bold transition active:scale-[0.98] ${seasonFilter === "seasonal"
                  ? "border-coral bg-coral text-white shadow-xs"
                  : "border-coral/25 bg-coral-soft text-coral-foreground hover:border-coral"
                }`}
            >
              {seasonFilter === "seasonal" && <Check className="size-3 stroke-[2.5]" />}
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
                  className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-bold transition active:scale-[0.98] ${active
                      ? "border-brand bg-brand text-brand-foreground shadow-xs"
                      : "border-transparent bg-card text-foreground hover:border-cyan/60 hover:bg-cyan-soft/45"
                    }`}
                >
                  {active ? (
                    <Check className="size-3 stroke-[2.5]" />
                  ) : (
                    <CategoryIcon name={meta.icon} className="size-3 text-cyan" />
                  )}
                  {meta.shortLabel}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleSeasonChange("year_round")}
              aria-pressed={seasonFilter === "year_round"}
              className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-bold transition active:scale-[0.98] ${seasonFilter === "year_round"
                  ? "border-deep bg-deep text-lime shadow-xs"
                  : "border-transparent bg-card text-muted-foreground hover:border-cyan/60 hover:bg-cyan-soft/45 hover:text-foreground"
                }`}
            >
              {seasonFilter === "year_round" && <Check className="size-3 stroke-[2.5]" />}
              Todo el año
            </button>

            {isFiltered && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  handleSeasonChange("all");
                }}
                className="ml-auto inline-flex items-center gap-1 rounded-full border border-coral/30 bg-coral-soft px-2.5 py-1 text-xs font-bold text-coral-foreground transition hover:bg-coral hover:text-white"
              >
                <X className="size-3" /> Limpiar
              </button>
            )}
          </div>
        )}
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
              onAdd={addLine}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[24px] border border-dashed border-border bg-card p-8 text-center">
          <p className="font-heading text-base font-bold">
            No hay productos que coincidan con tus filtros
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              handleSeasonChange("all");
            }}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-bold text-brand-foreground shadow-xs transition hover:bg-brand/90"
          >
            Ver todos los productos
          </button>
        </div>
      )}
    </div>
  );
}
