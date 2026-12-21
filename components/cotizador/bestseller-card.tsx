"use client";

import { useMemo, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { money } from "@/lib/format";
import { priceLine } from "@/lib/pricing";
import { productImageUrl } from "@/lib/storage";
import type { CartLine, Product, VolumeTier } from "@/lib/types";

export function BestsellerCard({
  product,
  categoryName,
  generalTiers,
  badgeLabel,
  onAdd,
}: {
  product: Product;
  categoryName: string;
  generalTiers: VolumeTier[];
  badgeLabel: string;
  onAdd: (line: Omit<CartLine, "id">) => void;
}) {
  const [justAdded, setJustAdded] = useState(false);
  const imageUrl = productImageUrl(product.image_path);

  const defaultOptions = useMemo(
    () =>
      product.option_groups
        .map((g) => {
          const opt = g.options[0];
          if (!opt) return null;
          return { optionId: opt.id, group: g.name, option: opt.name, price_delta: opt.price_delta };
        })
        .filter(
          (o): o is { optionId: string; group: string; option: string; price_delta: number } =>
            o !== null
        ),
    [product]
  );

  const qty = Math.max(product.min_qty, 10);

  const priced = useMemo(
    () =>
      priceLine({
        basePrice: product.base_price,
        selectedOptions: defaultOptions,
        qty,
        minQty: product.min_qty,
        productTiers: product.volume_tiers,
        generalTiers,
      }),
    [product, defaultOptions, qty, generalTiers]
  );

  const effectiveUnitPrice =
    priced.discountPct > 0
      ? Math.round(priced.unitPrice * (1 - priced.discountPct / 100) * 100) / 100
      : priced.unitPrice;

  function handleClick() {
    onAdd({
      productId: product.id,
      categoryName,
      productName: product.name,
      unit: product.unit,
      basePrice: product.base_price,
      minQty: product.min_qty,
      selectedOptions: defaultOptions,
      qty,
      productTiers: product.volume_tiers,
      generalTiers,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="group block w-[165px] shrink-0 text-left sm:w-[185px]"
    >
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-soft/90 via-background/60 to-soft/80">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={product.name}
            loading="lazy"
            className="size-full object-cover transition duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="grid size-full place-items-center font-heading text-4xl font-extrabold text-brand/25">
            {product.name.charAt(0)}
          </span>
        )}

        <span className="absolute top-2 left-2 rounded-md bg-[#ffd400] px-2 py-1 text-[10px] font-extrabold tracking-wide text-[#1a1400] uppercase shadow-xs">
          {badgeLabel}
        </span>

        <span
          className={`absolute inset-0 flex items-center justify-center gap-1.5 bg-[#081c08]/80 text-sm font-extrabold text-white transition-opacity ${
            justAdded ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <Check className="size-4 stroke-[2.5] text-lime" /> Agregado
        </span>

        <span className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-[#111612] text-[#00dd00] shadow-xs transition group-hover:bg-[#00dd00] group-hover:text-[#081c08]">
          <ShoppingBag className="size-4" />
        </span>
      </div>

      <div className="mt-2.5 flex flex-col gap-1">
        <h3 className="line-clamp-2 text-sm leading-snug font-bold text-foreground">
          {product.name}
        </h3>

        <div className="flex items-baseline gap-1.5 tabular-nums">
          <span className="font-heading text-base font-extrabold text-foreground">
            {money(effectiveUnitPrice)}
          </span>
          {priced.discountPct > 0 && (
            <>
              <span className="text-xs font-medium text-muted-foreground line-through">
                {money(priced.unitPrice)}
              </span>
              <span className="rounded-full bg-lime px-1.5 py-0.2 text-[10px] font-extrabold text-[#102414]">
                -{priced.discountPct}%
              </span>
            </>
          )}
        </div>
      </div>
    </button>
  );
}
