"use client";

import { useMemo, useState } from "react";
import { Check, Minus, Plus, ShoppingBag, Wand2 } from "lucide-react";
import { CategoryIcon } from "./category-icon";
import { ProductCustomizerDialog } from "./product-customizer";
import { CardMediaWave } from "./wave-divider";
import { money } from "@/lib/format";
import { priceLine } from "@/lib/pricing";
import { productImageUrl } from "@/lib/storage";
import { formatSeasonWindow, getSeasonMeta } from "@/lib/seasons";
import type { CartLine, Product, VolumeTier } from "@/lib/types";

export function ProductCard({
  product,
  categoryName,
  generalTiers,
  onAdd,
}: {
  product: Product;
  categoryName: string;
  generalTiers: VolumeTier[];
  onAdd: (line: Omit<CartLine, "id">) => void;
}) {
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      product.option_groups.map((g) => [g.id, g.options[0]?.id]).filter(([, id]) => id)
    )
  );
  const [qty, setQty] = useState(Math.max(product.min_qty, 10));
  const [justAdded, setJustAdded] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);

  const imageUrl = productImageUrl(product.image_path);
  const seasonMeta = getSeasonMeta(product.season);
  const seasonWindow = formatSeasonWindow(product.season_start, product.season_end);

  const effectiveTiers = useMemo(
    () =>
      [...(product.volume_tiers.length > 0 ? product.volume_tiers : generalTiers)].sort(
        (a, b) => a.min_qty - b.min_qty
      ),
    [product.volume_tiers, generalTiers]
  );

  // Atajos rápidos de cantidad inspirados en Kadsticky (mínimo + escalas de descuento por volumen)
  const qtyPresets = useMemo(() => {
    const baseQty = Math.max(product.min_qty, 1);
    const items: Array<{ qty: number; discountPct: number }> = [{ qty: baseQty, discountPct: 0 }];
    for (const tier of effectiveTiers) {
      if (tier.min_qty > baseQty && items.length < 4) {
        items.push({ qty: tier.min_qty, discountPct: tier.discount_pct });
      }
    }
    return items.length > 1 ? items : [];
  }, [product.min_qty, effectiveTiers]);

  const selectedPriceableOptions = useMemo(
    () =>
      product.option_groups.map((g) => {
        const opt = g.options.find((o) => o.id === selected[g.id]);
        return { price_delta: opt?.price_delta ?? 0 };
      }),
    [product, selected]
  );

  const priced = useMemo(() => {
    const safeQty = Math.max(product.min_qty, qty);
    return priceLine({
      basePrice: product.base_price,
      selectedOptions: selectedPriceableOptions,
      qty: safeQty,
      minQty: product.min_qty,
      productTiers: product.volume_tiers,
      generalTiers,
    });
  }, [product, selectedPriceableOptions, qty, generalTiers]);

  const effectiveUnitPrice =
    priced.discountPct > 0
      ? Math.round(priced.unitPrice * (1 - priced.discountPct / 100) * 100) / 100
      : priced.unitPrice;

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

    onAdd({
      productId: product.id,
      categoryName,
      productName: product.name,
      unit: product.unit,
      basePrice: product.base_price,
      minQty: product.min_qty,
      selectedOptions,
      qty: Math.max(product.min_qty, qty),
      productTiers: product.volume_tiers,
      generalTiers,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      style={{ viewTransitionName: `product-${product.id}` }}
      className="group flex flex-col overflow-hidden rounded-[22px] border border-border/90 bg-card shadow-[0_10px_28px_-16px_rgba(16,36,20,0.2)] transition duration-200 hover:-translate-y-1 hover:border-brand/45 hover:shadow-[0_18px_38px_-16px_rgba(16,36,20,0.28)]"
    >
      <div className="relative grid aspect-4/3 place-items-center overflow-hidden bg-gradient-to-br from-soft/90 via-background/60 to-soft/80">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={product.name}
            loading="lazy"
            className="size-full object-cover transition duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="font-heading text-5xl font-extrabold text-brand/25">
            {product.name.charAt(0)}
          </span>
        )}

        {seasonMeta && (
          <span
            className={`absolute top-3 left-3 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold shadow-xs ${seasonMeta.pillClass}`}
          >
            <CategoryIcon name={seasonMeta.icon} className="size-3" />
            {seasonMeta.shortLabel}
          </span>
        )}

        {product.badge && (
          <span className="absolute top-10 right-3 rounded-full bg-[#102414]/90 px-2.5 py-0.5 text-[11px] font-bold text-lime shadow-xs backdrop-blur-xs">
            {product.badge}
          </span>
        )}

        <CardMediaWave />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5 pt-3.5">
        <div>
          <h3 className="font-heading text-lg leading-snug font-extrabold text-foreground">
            {product.name}
          </h3>
          {product.description && (
            <p className="mt-0.5 text-sm text-muted-foreground">{product.description}</p>
          )}
          {seasonMeta && seasonWindow && (
            <p className="mt-1 text-xs font-semibold text-cyan-foreground">
              Disponible: {seasonWindow}
            </p>
          )}
        </div>

        {/* Variantes estilo Shopify Dawn (pill seleccionada en tinta sólida) */}
        {product.option_groups.map((group) => (
          <div key={group.id} className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
              {group.name}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {group.options.map((opt) => {
                const active = selected[group.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelected((prev) => ({ ...prev, [group.id]: opt.id }))}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition active:scale-[0.98] ${
                      active
                        ? "border-[#102414] bg-[#102414] text-white shadow-2xs"
                        : "border-border bg-card text-foreground hover:border-foreground/50 hover:bg-soft/60"
                    }`}
                  >
                    {active && <Check className="size-3 stroke-[2.5] text-lime" />}
                    <span>{opt.name}</span>
                    {opt.price_delta > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums ${
                          active ? "bg-lime text-[#102414]" : "bg-soft text-accent-foreground"
                        }`}
                      >
                        +{money(opt.price_delta)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Escalas de volumen estilo e-commerce */}
        {qtyPresets.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
              Cantidad rápida
            </span>
            <div className="flex flex-wrap gap-1.5">
              {qtyPresets.map((preset) => {
                const isSelected = qty === preset.qty;
                return (
                  <button
                    key={preset.qty}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setQty(preset.qty)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold tabular-nums transition active:scale-[0.98] ${
                      isSelected
                        ? "border-brand bg-soft text-deep ring-1 ring-brand/30"
                        : "border-border bg-background/70 text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                    }`}
                  >
                    <span>
                      {preset.qty} {product.unit}
                    </span>
                    {preset.discountPct > 0 && (
                      <span className="rounded-full bg-coral px-1.5 py-0.2 text-[10px] font-bold text-white">
                        -{preset.discountPct}%
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Precio unitario + insignia de ahorro */}
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-border pt-3">
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="font-heading text-[1.35rem] font-extrabold text-foreground">
              {money(effectiveUnitPrice)}
            </span>
            {priced.discountPct > 0 && (
              <span className="text-xs font-medium text-muted-foreground line-through">
                {money(priced.unitPrice)}
              </span>
            )}
            <small className="text-xs font-medium text-muted-foreground">/ {product.unit}</small>
          </div>

          {priced.discountPct > 0 && (
            <span className="rounded-full bg-lime/75 px-2.5 py-0.5 text-[11px] font-extrabold text-[#102414]">
              Ahorra {priced.discountPct}%
            </span>
          )}
        </div>

        {/* Selector de cantidad + Botón Agregar tipo pill Shopify */}
        <div className="mt-auto flex items-center justify-between gap-2.5 pt-0.5">
          <div className="flex items-center overflow-hidden rounded-full border border-border bg-background focus-within:border-foreground">
            <button
              type="button"
              aria-label="Disminuir cantidad"
              onClick={() => setQty((q) => Math.max(product.min_qty, q - 1))}
              className="grid size-9 place-items-center text-muted-foreground transition hover:bg-soft hover:text-foreground active:scale-95"
            >
              <Minus className="size-3.5" />
            </button>
            <input
              type="number"
              value={qty}
              min={product.min_qty}
              onChange={(e) =>
                setQty(Math.max(product.min_qty, Number(e.target.value) || product.min_qty))
              }
              className="h-9 w-12 bg-transparent text-center text-sm font-bold tabular-nums text-foreground outline-none"
              aria-label="Cantidad"
            />
            <button
              type="button"
              aria-label="Aumentar cantidad"
              onClick={() => setQty((q) => q + 1)}
              className="grid size-9 place-items-center text-muted-foreground transition hover:bg-soft hover:text-foreground active:scale-95"
            >
              <Plus className="size-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-extrabold shadow-xs transition active:scale-[0.98] ${
              justAdded
                ? "bg-[#008400] text-white"
                : "bg-[#111612] text-white hover:bg-[#00dd00] hover:text-[#081c08]"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="size-4 stroke-[2.5]" /> Agregado
              </>
            ) : (
              <>
                <ShoppingBag className="size-4 text-[#00dd00] transition group-hover:text-current" /> Agregar
              </>
            )}
          </button>
        </div>

        {/* Botón secundario de personalización en vivo */}
        <button
          type="button"
          onClick={() => setCustomizerOpen(true)}
          className="inline-flex h-9.5 w-full items-center justify-center gap-1.5 rounded-full border border-[#00c800]/45 bg-soft px-3 text-xs font-bold text-[#007500] transition hover:border-[#00dd00] hover:bg-[#00dd00] hover:text-[#081c08] active:scale-[0.98]"
        >
          <Wand2 className="size-3.5" />
          Personalizar texto, color o logo
        </button>

        {qty < product.min_qty && (
          <p className="text-xs font-semibold text-coral-foreground">
            Pedido mínimo: {product.min_qty} {product.unit}.
          </p>
        )}
      </div>

      <ProductCustomizerDialog
        open={customizerOpen}
        onOpenChange={setCustomizerOpen}
        product={product}
        categoryName={categoryName}
        generalTiers={generalTiers}
        initialSelectedOptions={selected}
        initialQty={qty}
        onAdd={onAdd}
      />
    </article>
  );
}
