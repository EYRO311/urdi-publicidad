import { describe, expect, it } from "vitest";
import {
  formatSeasonWindow,
  getSeasonMeta,
  getSeasonStatus,
  isProductInSeasonNow,
  sortPublicProducts,
} from "./seasons";

describe("seasons helpers", () => {
  it("classifies year-round products as always visible", () => {
    const item = { season: null, season_start: null, season_end: null };
    expect(getSeasonStatus(item, "2026-11-23")).toBe("always");
    expect(isProductInSeasonNow(item, "2026-11-23")).toBe(true);
  });

  it("keeps seasonal product without dates active", () => {
    const item = { season: "navidad", season_start: null, season_end: null };
    expect(getSeasonStatus(item, "2026-07-10")).toBe("active");
    expect(isProductInSeasonNow(item, "2026-07-10")).toBe(true);
  });

  it("detects upcoming, active, and expired seasonal windows", () => {
    const item = {
      season: "navidad",
      season_start: "2026-11-15",
      season_end: "2026-12-25",
    };
    expect(getSeasonStatus(item, "2026-11-14")).toBe("upcoming");
    expect(isProductInSeasonNow(item, "2026-11-14")).toBe(false);

    expect(getSeasonStatus(item, "2026-11-15")).toBe("active");
    expect(getSeasonStatus(item, "2026-12-25")).toBe("active");
    expect(isProductInSeasonNow(item, "2026-11-23")).toBe(true);

    expect(getSeasonStatus(item, "2026-12-26")).toBe("expired");
    expect(isProductInSeasonNow(item, "2026-12-26")).toBe(false);
  });

  it("resolves preset and custom season metadata", () => {
    expect(getSeasonMeta("dia-muertos")?.shortLabel).toBe("Día de Muertos");
    expect(getSeasonMeta("Buen Fin")?.label).toBe("Buen Fin");
    expect(getSeasonMeta(null)).toBeNull();
  });

  it("formats season date windows", () => {
    expect(formatSeasonWindow("2026-11-01", "2026-12-24")).toContain("–");
    expect(formatSeasonWindow("2026-11-01", null)).toMatch(/^Desde /);
    expect(formatSeasonWindow(null, "2026-12-24")).toMatch(/^Hasta /);
    expect(formatSeasonWindow(null, null)).toBeNull();
  });

  it("sorts public products by featured, season, price, and name", () => {
    const sample = [
      { id: "a", name: "Sello madera", base_price: 220, sort_order: 20, season: null },
      { id: "b", name: "Sello navideño", base_price: 250, sort_order: 30, season: "navidad" },
      { id: "c", name: "Autoentintable", base_price: 180, sort_order: 10, season: null },
    ];

    expect(sortPublicProducts(sample, "featured").map((p) => p.id)).toEqual(["c", "a", "b"]);
    expect(sortPublicProducts(sample, "season").map((p) => p.id)).toEqual(["b", "c", "a"]);
    expect(sortPublicProducts(sample, "price_asc").map((p) => p.id)).toEqual(["c", "a", "b"]);
    expect(sortPublicProducts(sample, "price_desc").map((p) => p.id)).toEqual(["b", "a", "c"]);
    expect(sortPublicProducts(sample, "name_asc").map((p) => p.id)).toEqual(["c", "a", "b"]);
  });
});
