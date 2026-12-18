import { describe, expect, it } from "vitest";
import {
  formatCustomizationSummary,
  getFontOption,
  hasCustomizationContent,
  inferMockupShape,
} from "./customization";

describe("customization helpers", () => {
  it("infers the right mockup shape for Urdi product lines", () => {
    expect(inferMockupShape("Sellos", "Sello autoentintable")).toBe("stamp");
    expect(inferMockupShape("Pulseras", "Pulsera Tyvek")).toBe("band");
    expect(inferMockupShape("Cintas", "Lanyard sublimado")).toBe("band");
    expect(inferMockupShape("Bordados", "Gorra bordada")).toBe("embroidery");
    expect(inferMockupShape("Reconocimientos", "Placa de acrílico")).toBe("plaque");
    expect(inferMockupShape("Botones", "Botón publicitario")).toBe("sticker");
    expect(inferMockupShape("Stickers", "Sticker troquelado")).toBe("sticker");
    expect(inferMockupShape("Otro", "Artículo especial")).toBe("card");
  });

  it("detects empty vs meaningful customization", () => {
    expect(hasCustomizationContent(null)).toBe(false);
    expect(hasCustomizationContent({ fontId: "moderna", colorHex: "#111827" })).toBe(false);
    expect(hasCustomizationContent({ text: "Café Nube" })).toBe(true);
    expect(hasCustomizationContent({ logoPath: "designs/123.png" })).toBe(true);
    expect(hasCustomizationContent({ notes: "Logo centrado" })).toBe(true);
  });

  it("formats customization summary cleanly", () => {
    const summary = formatCustomizationSummary({
      text: "Urdi",
      fontLabel: "Impacto",
      colorName: "Verde Urdi",
      logoName: "mi-logo.png",
    });
    expect(summary).toContain('Texto: "Urdi"');
    expect(summary).toContain("Fuente: Impacto");
    expect(summary).toContain("Color: Verde Urdi");
    expect(summary).toContain("Logo: mi-logo.png");
  });

  it("falls back to default font when unknown", () => {
    expect(getFontOption("elegante").label).toBe("Elegante");
    expect(getFontOption("desconocida").id).toBe("moderna");
  });
});
