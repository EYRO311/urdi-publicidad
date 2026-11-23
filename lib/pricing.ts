// Lógica de precios (CLAUDE.md §5). Función pura: la usa el cliente para
// mostrar y el servidor para guardar — los precios SIEMPRE se recalculan
// y validan en el servidor antes de persistir una cotización.

import { IVA_RATE } from "./config";

export class PricingValidationError extends Error {}

export type PriceableOption = {
  price_delta: number;
};

export type PriceableTier = {
  min_qty: number;
  discount_pct: number;
};

export type QuoteLineInput = {
  basePrice: number;
  minQty: number;
  qty: number;
  selectedOptions: PriceableOption[];
  productTiers: PriceableTier[];
  generalTiers: PriceableTier[];
};

export type PricedLine = {
  unitPrice: number;
  discountPct: number;
  lineTotal: number;
};

export type QuoteTotals = {
  subtotal: number;
  iva: number;
  total: number;
};

/** Redondeo a centavos (2 decimales), evitando el error clásico de punto flotante. */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function unitPrice(basePrice: number, selectedOptions: PriceableOption[]): number {
  return basePrice + selectedOptions.reduce((sum, o) => sum + o.price_delta, 0);
}

/**
 * Escala del producto con mayor min_qty <= qty. Si el producto no tiene
 * escalas propias, usa las generales (product_id null). Sin escala aplicable,
 * el descuento es 0.
 */
export function discountPctFor(
  qty: number,
  productTiers: PriceableTier[],
  generalTiers: PriceableTier[]
): number {
  const tiers = productTiers.length > 0 ? productTiers : generalTiers;
  const applicable = tiers.filter((t) => t.min_qty <= qty);
  if (applicable.length === 0) return 0;
  const best = applicable.reduce((a, b) => (b.min_qty > a.min_qty ? b : a));
  return best.discount_pct;
}

export function priceLine(input: QuoteLineInput): PricedLine {
  if (input.qty < input.minQty) {
    throw new PricingValidationError(
      `La cantidad (${input.qty}) es menor al mínimo del producto (${input.minQty}).`
    );
  }

  const price = unitPrice(input.basePrice, input.selectedOptions);
  const discountPct = discountPctFor(input.qty, input.productTiers, input.generalTiers);
  const lineTotal = round2(price * input.qty * (1 - discountPct / 100));

  return { unitPrice: price, discountPct, lineTotal };
}

export function quoteTotals(lineTotals: number[]): QuoteTotals {
  const subtotal = round2(lineTotals.reduce((sum, t) => sum + t, 0));
  const iva = round2(subtotal * IVA_RATE);
  const total = round2(subtotal + iva);
  return { subtotal, iva, total };
}
