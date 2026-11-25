"use client";

import { useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useCart } from "./cart-context";
import { CategoryIcon } from "./category-icon";
import { money } from "@/lib/format";
import { productImageUrl } from "@/lib/storage";
import { formatSeasonWindow, getSeasonMeta } from "@/lib/seasons";
import type { Product, VolumeTier } from "@/lib/types";

export function ProductCard({
  product,
  categoryName,
  generalTiers,
}: {
  product: Product;
  categoryName: string;
  generalTiers: VolumeTier[];
}) {
  const { addLine } = useCart();
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      product.option_groups.map((g) => [g.id, g.options[0]?.id]).filter(([, id]) => id)
    )
  );
  const [qty, setQty] = useState(Math.max(product.min_qty, 10));
  const [justAdded, setJustAdded] = useState(false);

  const imageUrl = productImageUrl(product.image_path);
  const seasonMeta = getSeasonMeta(product.season);
  const seasonWindow = formatSeasonWindow(product.season_start, product.season_end);

  const unitPrice = useMemo(() => {
    const delta = product.option_groups.reduce((sum, g) => {
      const opt = g.options.find((o) => o.id === selected[g.id]);
      return sum + (opt?.price_delta ?? 0);
    }, 0);
    return product.base_price + delta;
  }, [product, selected]);

  const handleAdd = () => {
    const selectedOptions = product.option_groups
      .map((g) => {
        const opt = g.options.find((o) => o.id === selected[g.id]);
        if (!opt) return null;
        return { optionId: opt.id, group: g.name, option: opt.name, price_delta: opt.price_delta };
      })
      .filter(
        (o): o is { optionId: string; group: string; option: string; price_delta: number } =>
          o !== null
      );

    addLine({
      productId: product.id,
      categoryName,
      productName: product.name,
      unit: product.unit,
      basePrice: product.base_price,
      minQty: product.min_qty,
      selectedOptions,
      qty,
      productTiers: product.volume_tiers,
      generalTiers,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      style={{ viewTransitionName: `product-${product.id}` }}
      className="group flex flex-col overflow-hidden rounded-[22px] border border-border bg-card transition hover:border-primary/50 hover:shadow-md"
    >
      <div className="relative grid aspect-4/3 place-items-center overflow-hidden bg-soft">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={product.name}
            loading="lazy"
            className="size-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="font-heading text-4xl font-extrabold text-primary/35">
            {product.name.charAt(0)}
          </span>
        )}

        {seasonMeta && (
          <span
            className={`absolute top-3 left-3 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-xs ${seasonMeta.pillClass}`}
          >
            <CategoryIcon name={seasonMeta.icon} className="size-3" />
            {seasonMeta.shortLabel}
          </span>
        )}

        {product.badge && (
          <span className="absolute top-3 right-3 rounded-full bg-lime px-2.5 py-1 text-[11px] font-bold text-[#12291c] shadow-xs">
            {product.badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div>
          <h3 className="text-lg font-bold leading-snug">{product.name}</h3>
          {product.description && (
            <p className="mt-0.5 text-sm text-muted-foreground">{product.description}</p>
          )}
          {seasonMeta && seasonWindow && (
            <p className="mt-1 text-xs font-medium text-accent-foreground">
              Disponible: {seasonWindow}
            </p>
          )}
        </div>

        {product.option_groups.map((group) => (
          <div key={group.id} className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {group.name}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {group.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelected((prev) => ({ ...prev, [group.id]: opt.id }))}
                  className={`rounded-full border px-2.5 py-1 text-[13px] font-medium transition ${
                    selected[group.id] === opt.id
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background hover:border-primary/60"
                  }`}
                >
                  {opt.name}
                  {opt.price_delta > 0 && (
                    <span className="ml-1 opacity-75">+{money(opt.price_delta)}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="text-lg font-bold">
          {money(unitPrice)}{" "}
          <small className="text-[13px] font-medium text-muted-foreground">/ {product.unit}</small>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2.5 pt-1">
          <div className="flex items-center rounded-xl border border-border bg-background">
            <button
              type="button"
              aria-label="Menos"
              onClick={() => setQty((q) => Math.max(product.min_qty, q - 1))}
              className="grid size-9 place-items-center text-muted-foreground transition hover:text-foreground"
            >
              <Minus className="size-4" />
            </button>
            <input
              type="number"
              value={qty}
              min={product.min_qty}
              onChange={(e) =>
                setQty(Math.max(product.min_qty, Number(e.target.value) || product.min_qty))
              }
              className="h-9 w-13 bg-transparent text-center font-semibold"
              aria-label="Cantidad"
            />
            <button
              type="button"
              aria-label="Más"
              onClick={() => setQty((q) => q + 1)}
              className="grid size-9 place-items-center text-muted-foreground transition hover:text-foreground"
            >
              <Plus className="size-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
              justAdded
                ? "bg-ok text-white"
                : "bg-foreground text-background hover:bg-primary hover:text-primary-foreground"
            }`}
          >
            {justAdded ? "✓ Agregado" : "Agregar"}
          </button>
        </div>
        {qty < product.min_qty && (
          <p className="text-xs text-destructive">
            Pedido mínimo: {product.min_qty} {product.unit}.
          </p>
        )}
      </div>
    </article>
  );
}
