import { createServiceClient } from "@/lib/supabase/service";
import { priceLine, quoteTotals, PricingValidationError } from "@/lib/pricing";
import type { ProductCustomization } from "@/lib/customization";

export type QuoteLineInput = {
  productId: string;
  qty: number;
  optionIds: string[];
  customization?: ProductCustomization | null;
};

export type PreparedQuoteLine = {
  product_id: string;
  product_name: string;
  category_name: string;
  options: Array<{ group: string; option: string; price_delta: number }>;
  customization: ProductCustomization | null;
  qty: number;
  unit: string;
  unit_price: number;
  discount_pct: number;
  line_total: number;
};

export type BuildQuoteResult =
  | { ok: true; lines: PreparedQuoteLine[]; totals: { subtotal: number; iva: number; total: number } }
  | { ok: false; error: string };

type ProductRow = {
  id: string;
  name: string;
  base_price: number;
  unit: string;
  min_qty: number;
  active: boolean;
  categories: { name: string } | null;
  option_groups: Array<{
    id: string;
    name: string;
    options: Array<{ id: string; name: string; price_delta: number; active: boolean }> | null;
  }> | null;
  volume_tiers: Array<{ min_qty: number; discount_pct: number }> | null;
};

/**
 * Núcleo compartido de recálculo de precios en el servidor (CLAUDE.md §5):
 * vuelve a leer cada producto y sus opciones/escalas vigentes antes de
 * armar las partidas, sin confiar en montos que vengan del cliente. Lo usa
 * tanto la cotización pública (app/cotizacion/actions.ts) como la propuesta
 * de mostrador creada por un empleado (app/admin/.../cotizaciones/nueva).
 */
export async function buildQuoteFromLines(
  lines: QuoteLineInput[],
  supabase: ReturnType<typeof createServiceClient>
): Promise<BuildQuoteResult> {
  const { data: generalTiersRows, error: tiersError } = await supabase
    .from("volume_tiers")
    .select("min_qty, discount_pct")
    .is("product_id", null);
  if (tiersError) {
    return { ok: false, error: "No se pudieron cargar las escalas de descuento." };
  }
  const generalTiers = (generalTiersRows ?? []).map((t) => ({
    min_qty: t.min_qty,
    discount_pct: Number(t.discount_pct),
  }));

  const preparedLines: PreparedQuoteLine[] = [];

  for (const line of lines) {
    const { data: productData, error: productError } = await supabase
      .from("products")
      .select(
        "id, name, base_price, unit, min_qty, active, categories(name), option_groups(id, name, options(id, name, price_delta, active)), volume_tiers(min_qty, discount_pct)"
      )
      .eq("id", line.productId)
      .single();

    const product = productData as unknown as ProductRow | null;

    if (productError || !product || !product.active) {
      return { ok: false, error: "Uno de los productos de la cotización ya no está disponible." };
    }

    try {
      const allOptions = (product.option_groups ?? []).flatMap((group) =>
        (group.options ?? []).map((option) => ({ ...option, groupName: group.name }))
      );
      const selected = line.optionIds.map((optionId) => {
        const opt = allOptions.find((o) => o.id === optionId && o.active);
        if (!opt) {
          throw new PricingValidationError(
            "Una de las opciones elegidas ya no está disponible. Vuelve a armar la cotización."
          );
        }
        return opt;
      });

      const priced = priceLine({
        basePrice: Number(product.base_price),
        minQty: product.min_qty,
        qty: line.qty,
        selectedOptions: selected.map((o) => ({ price_delta: Number(o.price_delta) })),
        productTiers: (product.volume_tiers ?? []).map((t) => ({
          min_qty: t.min_qty,
          discount_pct: Number(t.discount_pct),
        })),
        generalTiers,
      });

      preparedLines.push({
        product_id: product.id,
        product_name: product.name,
        category_name: product.categories?.name ?? "",
        options: selected.map((o) => ({
          group: o.groupName,
          option: o.name,
          price_delta: Number(o.price_delta),
        })),
        customization: line.customization ?? null,
        qty: line.qty,
        unit: product.unit,
        unit_price: priced.unitPrice,
        discount_pct: priced.discountPct,
        line_total: priced.lineTotal,
      });
    } catch (err) {
      if (err instanceof PricingValidationError) {
        return { ok: false, error: `${product.name}: ${err.message}` };
      }
      throw err;
    }
  }

  const totals = quoteTotals(preparedLines.map((l) => l.line_total));

  return { ok: true, lines: preparedLines, totals };
}
