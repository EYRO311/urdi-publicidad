import type { ProductCustomization } from "./customization";

export type Option = {
  id: string;
  name: string;
  price_delta: number;
  sort_order: number;
};

export type OptionGroup = {
  id: string;
  name: string;
  required: boolean;
  sort_order: number;
  options: Option[];
};

export type VolumeTier = {
  id: string;
  min_qty: number;
  discount_pct: number;
};

export type Product = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  base_price: number;
  unit: string;
  min_qty: number;
  image_path: string | null;
  badge: string | null;
  season: string | null;
  season_start: string | null;
  season_end: string | null;
  sort_order: number;
  option_groups: OptionGroup[];
  volume_tiers: VolumeTier[];
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  badge: string | null;
  sort_order: number;
  products: Product[];
};

export type SelectedOption = {
  optionId: string;
  group: string;
  option: string;
  price_delta: number;
};

export type CartLine = {
  id: string; // id local único de la línea (crypto.randomUUID())
  productId: string;
  categoryName: string;
  productName: string;
  unit: string;
  basePrice: number;
  minQty: number;
  selectedOptions: SelectedOption[];
  qty: number;
  // snapshot de las escalas al momento de agregar: lo necesario para que
  // lib/pricing.ts calcule el descuento igual que lo hará el servidor.
  productTiers: VolumeTier[];
  generalTiers: VolumeTier[];
  // personalización opcional (texto, fuente, color, logo subido, notas).
  customization?: ProductCustomization;
};
