// Configuración de temporadas disponibles para productos del catálogo Urdi.
// Mantener aquí las campañas y sus estilos para no dispersarlos en componentes (CLAUDE.md §13).

export type SeasonPreset = {
  key: string;
  label: string;
  shortLabel: string;
  icon: string; // nombre kebab-case de lucide-react (CategoryIcon)
  /** Clases de insignia compatibles con modo claro y oscuro, armonizadas con la paleta verde Urdi. */
  pillClass: string;
};

export const SEASON_PRESETS: readonly SeasonPreset[] = [
  {
    key: "san-valentin",
    label: "San Valentín",
    shortLabel: "San Valentín",
    icon: "heart",
    pillClass:
      "bg-rose-100 text-rose-900 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800/60",
  },
  {
    key: "primavera-verano",
    label: "Primavera / Verano",
    shortLabel: "Primavera-Verano",
    icon: "sun",
    pillClass:
      "bg-lime/45 text-[#12291c] border-lime dark:bg-lime/25 dark:text-lime dark:border-lime/40",
  },
  {
    key: "dia-madres",
    label: "Día de las Madres",
    shortLabel: "Día de Madres",
    icon: "flower-2",
    pillClass:
      "bg-fuchsia-100 text-fuchsia-900 border-fuchsia-200 dark:bg-fuchsia-950/60 dark:text-fuchsia-200 dark:border-fuchsia-800/60",
  },
  {
    key: "graduaciones",
    label: "Graduaciones",
    shortLabel: "Graduaciones",
    icon: "graduation-cap",
    pillClass:
      "bg-emerald-100 text-emerald-950 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-800/60",
  },
  {
    key: "regreso-clases",
    label: "Regreso a clases",
    shortLabel: "Regreso a clases",
    icon: "backpack",
    pillClass:
      "bg-teal-100 text-teal-950 border-teal-200 dark:bg-teal-950/70 dark:text-teal-200 dark:border-teal-800/60",
  },
  {
    key: "fiestas-patrias",
    label: "Fiestas Patrias",
    shortLabel: "Fiestas Patrias",
    icon: "flag",
    pillClass:
      "bg-primary/15 text-accent-foreground border-primary/30 dark:bg-primary/20 dark:text-accent-foreground dark:border-primary/40",
  },
  {
    key: "dia-muertos",
    label: "Día de Muertos / Halloween",
    shortLabel: "Día de Muertos",
    icon: "sparkles",
    pillClass:
      "bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800/60",
  },
  {
    key: "navidad",
    label: "Navidad / Fin de año",
    shortLabel: "Navidad",
    icon: "snowflake",
    pillClass:
      "bg-deep text-lime border-deep dark:bg-deep dark:text-lime dark:border-lime/30",
  },
  {
    key: "otono-invierno",
    label: "Otoño / Invierno",
    shortLabel: "Otoño-Invierno",
    icon: "leaf",
    pillClass:
      "bg-orange-100 text-orange-950 border-orange-200 dark:bg-orange-950/60 dark:text-orange-200 dark:border-orange-800/60",
  },
] as const;

export const CUSTOM_SEASON_VALUE = "__custom__";

const PRESET_MAP = new Map<string, SeasonPreset>(SEASON_PRESETS.map((s) => [s.key, s]));

export function isPresetSeason(season: string | null | undefined): boolean {
  return Boolean(season && PRESET_MAP.has(season));
}

export function getSeasonMeta(season: string | null | undefined): SeasonPreset | null {
  const trimmed = season?.trim();
  if (!trimmed) return null;
  const preset = PRESET_MAP.get(trimmed);
  if (preset) return preset;
  return {
    key: trimmed,
    label: trimmed,
    shortLabel: trimmed,
    icon: "calendar",
    pillClass: "bg-soft text-accent-foreground border-primary/25",
  };
}

export type SeasonStatus = "always" | "active" | "upcoming" | "expired";

export type SeasonalFields = {
  season: string | null;
  season_start: string | null;
  season_end: string | null;
};

/** Fecha actual en formato YYYY-MM-DD (zona horaria de CDMX por defecto). */
export function getTodayIso(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Mexico_City",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function getSeasonStatus(
  item: SeasonalFields,
  todayIso: string = getTodayIso()
): SeasonStatus {
  const hasSeason = Boolean(item.season?.trim());
  const start = item.season_start?.trim() || null;
  const end = item.season_end?.trim() || null;

  if (!hasSeason && !start && !end) return "always";
  if (start && todayIso < start) return "upcoming";
  if (end && todayIso > end) return "expired";
  return "active";
}

/**
 * Un producto es visible en el sitio público si es de todo el año o si su
 * temporada está vigente hoy (sin fechas = vigente mientras esté activo).
 */
export function isProductInSeasonNow(
  item: SeasonalFields,
  todayIso: string = getTodayIso()
): boolean {
  const status = getSeasonStatus(item, todayIso);
  return status === "always" || status === "active";
}

const SHORT_DATE_FORMAT = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

function formatShortIsoDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return iso;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return SHORT_DATE_FORMAT.format(date).replace(/\.$/, "");
}

export function formatSeasonWindow(
  start: string | null | undefined,
  end: string | null | undefined
): string | null {
  const s = start?.trim() || null;
  const e = end?.trim() || null;
  if (s && e) return `${formatShortIsoDate(s)} – ${formatShortIsoDate(e)}`;
  if (s) return `Desde ${formatShortIsoDate(s)}`;
  if (e) return `Hasta ${formatShortIsoDate(e)}`;
  return null;
}

export type PublicSortOption = "featured" | "season" | "price_asc" | "price_desc" | "name_asc";

export const PUBLIC_SORT_LABELS: Record<PublicSortOption, string> = {
  featured: "Orden recomendado",
  season: "De temporada primero",
  price_asc: "Precio: menor a mayor",
  price_desc: "Precio: mayor a menor",
  name_asc: "Nombre: A – Z",
};

export function sortPublicProducts<
  T extends { name: string; base_price: number; sort_order: number; season: string | null }
>(products: readonly T[], sortBy: PublicSortOption): T[] {
  const copy = [...products];
  switch (sortBy) {
    case "price_asc":
      return copy.sort((a, b) => a.base_price - b.base_price || a.sort_order - b.sort_order);
    case "price_desc":
      return copy.sort((a, b) => b.base_price - a.base_price || a.sort_order - b.sort_order);
    case "name_asc":
      return copy.sort((a, b) => a.name.localeCompare(b.name, "es-MX"));
    case "season":
      return copy.sort((a, b) => {
        const aSeasonal = a.season ? 0 : 1;
        const bSeasonal = b.season ? 0 : 1;
        return aSeasonal - bSeasonal || a.sort_order - b.sort_order;
      });
    case "featured":
    default:
      return copy.sort((a, b) => a.sort_order - b.sort_order);
  }
}
