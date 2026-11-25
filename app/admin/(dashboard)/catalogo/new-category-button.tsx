"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CategoryIcon } from "@/components/cotizador/category-icon";
import { createCategory } from "./actions";

const ICON_OPTIONS = [
  { key: "stamp", label: "Sello" },
  { key: "droplet", label: "Tinta" },
  { key: "circle-dashed", label: "Pulsera" },
  { key: "ribbon", label: "Cinta" },
  { key: "badge", label: "Botón" },
  { key: "shirt", label: "Bordado" },
  { key: "award", label: "Premio" },
  { key: "sparkles", label: "Temporada" },
  { key: "gift", label: "Regalo" },
  { key: "sticker", label: "Sticker" },
  { key: "tag", label: "Etiqueta" },
  { key: "package", label: "General" },
] as const;

export function NewCategoryButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<string>("package");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(formData: FormData) {
    setSaving(true);
    setError(null);
    formData.set("icon", selectedIcon);
    const result = await createCategory(formData);
    setSaving(false);

    if (result?.error) {
      setError(result.error);
      return;
    }
    router.refresh();
    setSelectedIcon("package");
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <button
            type="button"
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-lime px-4 py-2.5 text-sm font-bold text-[#12291c] shadow-sm transition hover:brightness-95 active:translate-y-px"
          />
        }
      >
        <Plus className="size-4 stroke-[2.5]" /> Nueva categoría
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <form action={handleSubmit} className="flex h-full flex-col">
          <SheetHeader className="border-b border-border bg-soft/45 pb-4">
            <span className="w-fit rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-bold text-[#12291c]">
              Catálogo Urdi
            </span>
            <SheetTitle className="font-heading text-xl font-extrabold">Nueva categoría</SheetTitle>
            <SheetDescription>
              Agrega una sección al catálogo para organizar tus productos.
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="cat-name" className="text-sm font-semibold">
                Nombre
              </label>
              <Input
                id="cat-name"
                name="name"
                placeholder="Ej. Stickers y etiquetas"
                className="h-10 rounded-xl bg-background"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="cat-description" className="text-sm font-semibold">
                Descripción corta (opcional)
              </label>
              <Textarea
                id="cat-description"
                name="description"
                placeholder="Qué incluye esta categoría para orientar al cliente."
                className="rounded-xl bg-background"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="cat-badge" className="text-sm font-semibold">
                Etiqueta destacada (opcional)
              </label>
              <Input
                id="cat-badge"
                name="badge"
                placeholder="Ej. Más pedido, Temporada, Nuevo"
                className="h-10 rounded-xl bg-background"
              />
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold">Ícono</span>
              <div className="grid grid-cols-4 gap-2">
                {ICON_OPTIONS.map((item) => {
                  const active = selectedIcon === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setSelectedIcon(item.key)}
                      className={`flex flex-col items-center gap-1 rounded-xl border p-2 text-xs font-medium transition ${
                        active
                          ? "border-primary bg-soft text-accent-foreground ring-2 ring-primary/30"
                          : "border-border bg-card text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      <CategoryIcon name={item.key} className="size-4" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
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
              {saving ? "Creando..." : "Crear categoría"}
            </button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
