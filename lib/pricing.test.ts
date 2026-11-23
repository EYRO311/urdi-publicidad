import { describe, expect, it } from "vitest";
import { PricingValidationError, priceLine, quoteTotals, round2 } from "./pricing";

const GENERAL_TIERS = [
  { min_qty: 50, discount_pct: 10 },
  { min_qty: 100, discount_pct: 15 },
];

describe("priceLine", () => {
  it("producto sin opciones ni escalas", () => {
    const result = priceLine({
      basePrice: 100,
      minQty: 1,
      qty: 3,
      selectedOptions: [],
      productTiers: [],
      generalTiers: [],
    });
    expect(result).toEqual({ unitPrice: 100, discountPct: 0, lineTotal: 300 });
  });

  it("opción con price_delta positivo y otra negativa", () => {
    const result = priceLine({
      basePrice: 100,
      minQty: 1,
      qty: 1,
      selectedOptions: [{ price_delta: 20 }, { price_delta: -5 }],
      productTiers: [],
      generalTiers: [],
    });
    expect(result.unitPrice).toBe(115);
    expect(result.lineTotal).toBe(115);
  });

  it("cantidad justo en el límite de una escala (50 con min_qty 50)", () => {
    const result = priceLine({
      basePrice: 10,
      minQty: 1,
      qty: 50,
      selectedOptions: [],
      productTiers: [],
      generalTiers: GENERAL_TIERS,
    });
    // 10 * 50 * 0.90 = 450
    expect(result.discountPct).toBe(10);
    expect(result.lineTotal).toBe(450);
  });

  it("un qty por debajo de la escala no la aplica", () => {
    const result = priceLine({
      basePrice: 10,
      minQty: 1,
      qty: 49,
      selectedOptions: [],
      productTiers: [],
      generalTiers: GENERAL_TIERS,
    });
    expect(result.discountPct).toBe(0);
    expect(result.lineTotal).toBe(490);
  });

  it("producto con escalas propias ignora las generales", () => {
    const result = priceLine({
      basePrice: 10,
      minQty: 1,
      qty: 50,
      selectedOptions: [],
      productTiers: [{ min_qty: 20, discount_pct: 5 }],
      generalTiers: GENERAL_TIERS,
    });
    // usa la escala propia (5%), no la general (10%)
    expect(result.discountPct).toBe(5);
    expect(result.lineTotal).toBe(475);
  });

  it("cantidad menor al mínimo del producto lanza error de validación", () => {
    expect(() =>
      priceLine({
        basePrice: 10,
        minQty: 10,
        qty: 5,
        selectedOptions: [],
        productTiers: [],
        generalTiers: [],
      })
    ).toThrow(PricingValidationError);
  });

  it("redondeo a centavos", () => {
    const result = priceLine({
      basePrice: 10.333,
      minQty: 1,
      qty: 1,
      selectedOptions: [],
      productTiers: [],
      generalTiers: [],
    });
    expect(result.lineTotal).toBe(10.33);
    // caso clásico de error de punto flotante en JS: 1.005 * 100 no da 100.5 exacto
    expect(round2(1.005)).toBe(1.01);
  });
});

describe("quoteTotals", () => {
  it("calcula subtotal, iva (16%) y total", () => {
    const totals = quoteTotals([300, 115]);
    expect(totals.subtotal).toBe(415);
    expect(totals.iva).toBe(66.4);
    expect(totals.total).toBe(481.4);
  });

  it("suma sin partidas da todo en cero", () => {
    expect(quoteTotals([])).toEqual({ subtotal: 0, iva: 0, total: 0 });
  });
});
