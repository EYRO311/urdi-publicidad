"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarRange, Sparkles, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CategoryIcon } from "@/components/cotizador/category-icon";
import {
  CUSTOM_SEASON_VALUE,
  SEASON_PRESETS,
  isPresetSeason,
} from "@/lib/seasons";
import type { AdminProduct } from "@/lib/catalog";
import { createProduct, updateProduct } from "../actions";

export function ProductEditSheet({
  product,
  categoryId,
  categorySlug,
  onClose,
}: {
  product: AdminProduct | "new" | null;
  categoryId: string;
  categorySlug: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const isNew = product === "new";
  const editing = isNew ? null : product;

  const initialSeason = editing?.season?.trim() ?? "";
  const initialSelection = !initialSeason
    ? ""
    : isPresetSeason(initialSeason)
      ? initialSeason
      : CUSTOM_SEASON_VALUE;

  const [seasonChoice, setSeasonChoice] = useState<string>(initialSelection);
  const [customSeason, setCustomSeason] = useState<string>(
    initialSelection === CUSTOM_SEASON_VALUE ? initialSeason : ""
  );
  const [seasonStart, setSeasonStart] = useState<string>(editing?.season_start ?? "");
  const [seasonEnd, setSeasonEnd] = useState<string>(editing?.season_end ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const resolvedSeason =
    seasonChoice === CUSTOM_SEASON_VALUE ? customSeason.trim() : seasonChoice;

  async function handleSubmit(formData: FormData) {
    setSaving(true);
    setError(null);

    if (seasonChoice === CUSTOM_SEASON_VALUE && !customSeason.trim()) {
      setSaving(false);
      setError("Escribe el nombre de la temporada personalizada o elige una opción.");
      return;
    }

    formData.set("season", resolvedSeason);
    formData.set("season_start", resolvedSeason ? seasonStart : "");
    formData.set("season_end", resolvedSeason ? seasonEnd : "");

    const result = isNew ? await createProduct(formData) : await updateProduct(formData);
    setSaving(false);

    if (result?.error) {
      setError(result.error);
      return;
    }
    router.refresh();
    onClose();
  }

  return (
    <Sheet open={product !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-lg">
        {product && (
          <form action={handleSubmit} className="flex h-full flex-col">
            <SheetHeader className="border-b border-border bg-soft/45 pb-4">
              <span className="w-fit rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-bold text-[#12291c]">
                {isNew ? "Alta de producto" : "Edición de producto"}
              </span>
              <SheetTitle className="font-heading text-xl font-extrabold">
                {isNew ? "Nuevo producto" : editing?.name}
              </SheetTitle>
              <SheetDescription>
                Configura nombre, precio base y si pertenece a una campaña de temporada.
              </SheetDescription>
            </SheetHeader>

            {editing && <input type="hidden" name="productId" value={editing.id} />}
            {isNew && <input type="hidden" name="categoryId" value={categoryId} />}
            <input type="hidden" name="categorySlug" value={categorySlug} />

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="prod-name" className="text-sm font-semibold">
                  Nombre
                </label>
                <Input
                  id="prod-name"
                  name="name"
                  defaultValue={editing?.name ?? ""}
                  placeholder="Ej. Sello navideño de madera"
                  className="h-10 rounded-xl bg-background"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="prod-description" className="text-sm font-semibold">
                  Descripción
                </label>
                <Textarea
                  id="prod-description"
                  name="description"
                  defaultValue={editing?.description ?? ""}
                  placeholder="Detalles de tamaño, material o acabado."
                  className="rounded-xl bg-background"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="prod-base-price" className="text-sm font-semibold">
                    Precio base (MXN)
                  </label>
                  <Input
                    id="prod-base-price"
                    name="base_price"
                    type="number"
                    step="0.01"
                    min="0"
                    defaultValue={editing?.base_price ?? 0}
                    className="h-10 rounded-xl bg-background"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="prod-unit" className="text-sm font-semibold">
                    Unidad
                  </label>
                  <Input
                    id="prod-unit"
                    name="unit"
                    defaultValue={editing?.unit ?? "pza"}
                    placeholder="pza, metro, hoja..."
                    className="h-10 rounded-xl bg-background"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="prod-min-qty" className="text-sm font-semibold">
                    Cantidad mínima
                  </label>
                  <Input
                    id="prod-min-qty"
                    name="min_qty"
                    type="number"
                    step="1"
                    min="1"
                    defaultValue={editing?.min_qty ?? 1}
                    className="h-10 rounded-xl bg-background"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="prod-badge" className="text-sm font-semibold">
                    Etiqueta (opcional)
                  </label>
                  <Input
                    id="prod-badge"
                    name="badge"
                    defaultValue={editing?.badge ?? ""}
                    placeholder="Nuevo, Más pedido..."
                    className="h-10 rounded-xl bg-background"
                  />
                </div>
              </div>

              {/* Bloque de opciones por temporada */}
              <div className="flex flex-col gap-3 rounded-2xl border border-border bg-soft/45 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="grid size-7 place-items-center rounded-lg bg-deep text-lime">
                      <CalendarRange className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-foreground">Disponibilidad por temporada</p>
                      <p className="text-xs text-muted-foreground">
                        Etiqueta productos de campaña y opcionalmente programa sus fechas.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSeasonChoice("");
                      setSeasonStart("");
                      setSeasonEnd("");
                    }}
                    aria-pressed={seasonChoice === ""}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      seasonChoice === ""
                        ? "border-deep bg-deep text-lime"
                        : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
                    }`}
                  >
                    Todo el año
                  </button>

                  {SEASON_PRESETS.map((preset) => {
                    const selected = seasonChoice === preset.key;
                    return (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => setSeasonChoice(preset.key)}
                        aria-pressed={selected}
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                          selected
                            ? "border-primary bg-primary text-primary-foreground shadow-xs"
                            : "border-border bg-card text-foreground hover:border-primary/50"
                        }`}
                      >
                        <CategoryIcon name={preset.icon} className="size-3.5" />
                        {preset.shortLabel}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setSeasonChoice(CUSTOM_SEASON_VALUE)}
                    aria-pressed={seasonChoice === CUSTOM_SEASON_VALUE}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      seasonChoice === CUSTOM_SEASON_VALUE
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-dashed border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
                    }`}
                  >
                    <Sparkles className="size-3.5" />
                    Otra temporada
                  </button>
                </div>

                {seasonChoice === CUSTOM_SEASON_VALUE && (
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="prod-custom-season" className="text-xs font-semibold">
                      Nombre de la temporada
                    </label>
                    <Input
                      id="prod-custom-season"
                      value={customSeason}
                      onChange={(e) => setCustomSeason(e.target.value)}
                      placeholder="Ej. Buen Fin, Día del Niño, Edición verano..."
                      maxLength={60}
                      className="h-9 rounded-xl bg-card"
                      required
                    />
                  </div>
                )}

                {seasonChoice !== "" && (
                  <div className="flex flex-col gap-2 border-t border-border/80 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground">
                        Vigencia automática (opcional)
                      </span>
                      {(seasonStart || seasonEnd) && (
                        <button
                          type="button"
                          onClick={() => {
                            setSeasonStart("");
                            setSeasonEnd("");
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent-foreground hover:underline"
                        >
                          <X className="size-3" /> Quitar fechas
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="flex flex-col gap-1">
                        <label htmlFor="prod-season-start" className="text-[11px] font-medium text-muted-foreground">
                          Visible desde
                        </label>
                        <Input
                          id="prod-season-start"
                          type="date"
                          value={seasonStart}
                          onChange={(e) => setSeasonStart(e.target.value)}
                          className="h-9 rounded-xl bg-card text-xs"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label htmlFor="prod-season-end" className="text-[11px] font-medium text-muted-foreground">
                          Visible hasta
                        </label>
                        <Input
                          id="prod-season-end"
                          type="date"
                          value={seasonEnd}
                          min={seasonStart || undefined}
                          onChange={(e) => setSeasonEnd(e.target.value)}
                          className="h-9 rounded-xl bg-card text-xs"
                        />
                      </div>
                    </div>

                    <p className="text-[11px] leading-relaxed text-muted-foreground">
                      Si dejas las fechas vacías, el producto se mostrará en la tienda mientras siga
                      activo. Si pones fechas, aparecerá automáticamente solo durante ese periodo.
                    </p>
                  </div>
                )}
              </div>

              {error && (
                <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {error}
                </p>
              )}
            </div>

            <SheetFooter className="border-t border-border bg-card">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary px-4 font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:opacity-50"
              >
                {saving ? "Guardando..." : isNew ? "Crear producto" : "Guardar cambios"}
              </button>
            </SheetFooter>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}
