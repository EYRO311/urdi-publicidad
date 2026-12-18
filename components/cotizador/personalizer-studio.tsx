"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { CategoryIcon } from "./category-icon";
import { ProductCustomizer } from "./product-customizer";
import { money } from "@/lib/format";
import type { Category, VolumeTier } from "@/lib/types";

function resolveInitialSelection(
  validCategories: Category[],
  initialCategorySlug?: string,
  initialProductSlug?: string
) {
  if (initialProductSlug) {
    for (const cat of validCategories) {
      const match = cat.products.find((p) => p.slug === initialProductSlug);
      if (match) return { catId: cat.id, prodId: match.id };
    }
  }
  if (initialCategorySlug) {
    const cat = validCategories.find((c) => c.slug === initialCategorySlug);
    if (cat && cat.products[0]) return { catId: cat.id, prodId: cat.products[0].id };
  }
  const firstCat = validCategories[0];
  return { catId: firstCat?.id ?? "", prodId: firstCat?.products[0]?.id ?? "" };
}

export function PersonalizerStudio({
  categories,
  generalTiers,
  initialCategorySlug,
  initialProductSlug,
}: {
  categories: Category[];
  generalTiers: VolumeTier[];
  initialCategorySlug?: string;
  initialProductSlug?: string;
}) {
  const validCategories = categories.filter((c) => c.products.length > 0);
  const initialSelection = resolveInitialSelection(
    validCategories,
    initialCategorySlug,
    initialProductSlug
  );

  const [selectedCategoryId, setSelectedCategoryId] = useState(initialSelection.catId);
  const [selectedProductId, setSelectedProductId] = useState(initialSelection.prodId);

  const activeCategory =
    validCategories.find((c) => c.id === selectedCategoryId) ?? validCategories[0] ?? null;
  const activeProduct =
    activeCategory?.products.find((p) => p.id === selectedProductId) ??
    activeCategory?.products[0] ??
    null;

  if (!activeCategory || !activeProduct) {
    return (
      <div className="rounded-[24px] border border-dashed border-border bg-card p-10 text-center">
        <p className="font-heading text-lg font-bold">Todavía no hay productos activos para personalizar</p>
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-bold text-brand-foreground"
        >
          Volver al inicio <ArrowRight className="size-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Selector rápido de categoría y producto */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
            Elige categoría
          </span>
          <div className="flex flex-wrap gap-1.5">
            {validCategories.map((cat) => {
              const active = cat.id === activeCategory.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedCategoryId(cat.id);
                    if (cat.products[0]) setSelectedProductId(cat.products[0].id);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.98] ${
                    active
                      ? "border-deep bg-deep text-white shadow-2xs"
                      : "border-border bg-background text-foreground hover:border-brand/50 hover:bg-soft/65"
                  }`}
                >
                  {active ? (
                    <Check className="size-3.5 stroke-[2.5] text-lime" />
                  ) : (
                    <CategoryIcon name={cat.icon} className="size-3.5 text-cyan" />
                  )}
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-border pt-3">
          <span className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
            Elige el producto de {activeCategory.name}
          </span>
          <div className="flex flex-wrap gap-2">
            {activeCategory.products.map((prod) => {
              const active = prod.id === activeProduct.id;
              return (
                <button
                  key={prod.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedProductId(prod.id)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition active:scale-[0.98] ${
                    active
                      ? "border-brand bg-brand text-brand-foreground shadow-2xs"
                      : "border-border bg-background text-foreground hover:border-brand/50 hover:bg-soft/65"
                  }`}
                >
                  <span>{prod.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      active ? "bg-white/20 text-white" : "bg-soft text-accent-foreground"
                    }`}
                  >
                    {money(prod.base_price)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Estudio interactivo de personalización */}
      <ProductCustomizer
        key={activeProduct.id}
        product={activeProduct}
        categoryName={activeCategory.name}
        generalTiers={generalTiers}
      />
    </div>
  );
}
