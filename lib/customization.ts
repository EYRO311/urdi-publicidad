// Opciones y utilidades puras para el Personalizador en vivo de Urdi.

export type ProductCustomization = {
  text?: string;
  subtext?: string;
  fontId?: string;
  fontLabel?: string;
  colorHex?: string;
  colorName?: string;
  baseColorHex?: string;
  baseColorName?: string;
  logoPath?: string;
  logoName?: string;
  notes?: string;
};

export type CustomFontOption = {
  id: string;
  label: string;
  sample: string;
  cssVar: string;
  uppercase?: boolean;
};

export const CUSTOM_FONTS: readonly CustomFontOption[] = [
  { id: "moderna", label: "Moderna", sample: "Aa", cssVar: "var(--font-heading)" },
  { id: "limpia", label: "Limpia", sample: "Aa", cssVar: "var(--font-sans)" },
  { id: "elegante", label: "Elegante", sample: "Aa", cssVar: "var(--font-serif-custom)" },
  { id: "manuscrita", label: "Manuscrita", sample: "Aa", cssVar: "var(--font-script-custom)" },
  {
    id: "impacto",
    label: "Impacto",
    sample: "AA",
    cssVar: "var(--font-display-custom)",
    uppercase: true,
  },
  { id: "tecnica", label: "Técnica", sample: "Aa", cssVar: "var(--font-mono-custom)" },
] as const;

export type ColorSwatch = {
  name: string;
  hex: string;
  light?: boolean;
};

export const INK_COLOR_SWATCHES: readonly ColorSwatch[] = [
  { name: "Negro", hex: "#111827" },
  { name: "Blanco", hex: "#FFFFFF", light: true },
  { name: "Verde Urdi", hex: "#29AA1F" },
  { name: "Azul cian", hex: "#00A8E8" },
  { name: "Rojo coral", hex: "#E63B2E" },
  { name: "Azul marino", hex: "#1E3A8A" },
  { name: "Dorado", hex: "#C59B27" },
  { name: "Rosa", hex: "#EC4899" },
  { name: "Morado", hex: "#7C3AED" },
  { name: "Naranja", hex: "#EA580C" },
] as const;

export const BASE_COLOR_SWATCHES: readonly ColorSwatch[] = [
  { name: "Blanco", hex: "#FFFFFF", light: true },
  { name: "Kraft / Beige", hex: "#E7D5B8", light: true },
  { name: "Negro", hex: "#18181B" },
  { name: "Verde", hex: "#1A7D17" },
  { name: "Azul cian", hex: "#00A8E8" },
  { name: "Rojo", hex: "#DC2626" },
  { name: "Acrílico", hex: "transparent", light: true },
] as const;

export type MockupShape = "stamp" | "band" | "sticker" | "embroidery" | "plaque" | "card";

/**
 * Infiere la silueta de vista previa más fiel según la categoría y nombre del producto.
 */
export function inferMockupShape(categoryName: string, productName: string): MockupShape {
  const haystack = `${categoryName} ${productName}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (haystack.includes("sello") || haystack.includes("tinta")) return "stamp";
  if (
    haystack.includes("pulsera") ||
    haystack.includes("cinta") ||
    haystack.includes("liston") ||
    haystack.includes("lanyard")
  ) {
    return "band";
  }
  if (haystack.includes("bordado") || haystack.includes("parche") || haystack.includes("gorra")) {
    return "embroidery";
  }
  if (
    haystack.includes("reconocimiento") ||
    haystack.includes("diploma") ||
    haystack.includes("placa") ||
    haystack.includes("medalla")
  ) {
    return "plaque";
  }
  if (haystack.includes("boton") || haystack.includes("sticker") || haystack.includes("etiqueta")) {
    return "sticker";
  }
  return "card";
}

export function getFontOption(fontId?: string | null): CustomFontOption {
  return CUSTOM_FONTS.find((f) => f.id === fontId) ?? CUSTOM_FONTS[0];
}

export function hasCustomizationContent(c: ProductCustomization | null | undefined): boolean {
  if (!c) return false;
  return Boolean(
    c.text?.trim() || c.subtext?.trim() || c.logoPath?.trim() || c.notes?.trim()
  );
}

export function formatCustomizationSummary(c: ProductCustomization | null | undefined): string {
  if (!c || !hasCustomizationContent(c)) return "";
  const parts: string[] = [];
  if (c.text?.trim()) parts.push(`Texto: "${c.text.trim()}"`);
  if (c.subtext?.trim()) parts.push(c.subtext.trim());
  if (c.fontLabel) parts.push(`Fuente: ${c.fontLabel}`);
  if (c.colorName) parts.push(`Color: ${c.colorName}`);
  if (c.baseColorName) parts.push(`Base: ${c.baseColorName}`);
  if (c.logoName || c.logoPath) parts.push(`Logo: ${c.logoName || "adjunto"}`);
  if (c.notes?.trim()) parts.push(`Nota: ${c.notes.trim()}`);
  return parts.join(" · ");
}
