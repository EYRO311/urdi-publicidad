"use client";

import { useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useCart } from "./cart-context";
import { money } from "@/lib/format";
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
    Object.fromEntries(product.option_groups.map((g) => [g.id, g.options[0]?.id]).filter(([, id]) => id))
  );
  const [qty, setQty] = useState(Math.max(product.min_qty, 10));
  const [justAdded, setJustAdded] = useState(false);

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
        return { group: g.name, option: opt.name, price_delta: opt.price_delta };
      })
      .filter((o): o is { group: string; option: string; price_delta: number } => o !== null);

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
    <article className="flex flex-col overflow-hidden rounded-[22px] border border-border bg-card">
      <div className="relative aspect-4/3 grid place-items-center bg-soft">
        {product.badge && (
          <span className="absolute top-3 right-3 rounded-full bg-lime px-2.5 py-1 text-[11px] font-bold text-[#12291c]">
            {product.badge}
          </span>
        )}
        <span className="font-heading text-3xl font-extrabold text-primary/40">
          {product.name.charAt(0)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <h3 className="text-lg font-bold">{product.name}</h3>
        {product.description && <p className="text-sm text-muted-foreground">{product.description}</p>}

        {product.option_groups.map((group) => (
          <div key={group.id} className="flex flex-wrap gap-1.5">
            {group.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelected((prev) => ({ ...prev, [group.id]: opt.id }))}
                className={`rounded-full border px-2.5 py-1.5 text-[13px] ${
                  selected[group.id] === opt.id
                    ? "border-foreground bg-foreground text-background"
                    : "border-border"
                }`}
              >
                {opt.name}
              </button>
            ))}
          </div>
        ))}

        <div className="text-lg font-bold">
          {money(unitPrice)} <small className="text-[13px] font-medium text-muted-foreground">/ {product.unit}</small>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2.5">
          <div className="flex items-center rounded-xl border border-border">
            <button
              type="button"
              aria-label="Menos"
              onClick={() => setQty((q) => Math.max(product.min_qty, q - 1))}
              className="grid size-9 place-items-center"
            >
              <Minus className="size-4" />
            </button>
            <input
              type="number"
              value={qty}
              min={product.min_qty}
              onChange={(e) => setQty(Math.max(product.min_qty, Number(e.target.value) || product.min_qty))}
              className="h-9 w-13 bg-transparent text-center font-semibold"
              aria-label="Cantidad"
            />
            <button
              type="button"
              aria-label="Más"
              onClick={() => setQty((q) => q + 1)}
              className="grid size-9 place-items-center"
            >
              <Plus className="size-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
              justAdded ? "bg-ok text-white" : "bg-foreground text-background"
            }`}
          >
            {justAdded ? "✓ Agregado" : "Agregar"}
          </button>
        </div>
        {qty < product.min_qty && (
          <p className="text-xs text-destructive">Pedido mínimo: {product.min_qty} {product.unit}.</p>
        )}
      </div>
    </article>
  );
}
