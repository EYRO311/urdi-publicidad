"use client";

import { useMemo, useOptimistic, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  CalendarRange,
  GripVertical,
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { CategoryIcon } from "@/components/cotizador/category-icon";
import { money } from "@/lib/format";
import { productImageUrl } from "@/lib/storage";
import {
  formatSeasonWindow,
  getSeasonMeta,
  getSeasonStatus,
} from "@/lib/seasons";
import type { AdminProduct } from "@/lib/catalog";
import { useVerticalReorder } from "@/lib/use-vertical-reorder";
import {
  reorderProducts,
  toggleProductActive,
  uploadProductImage,
} from "../actions";
import { ProductEditSheet } from "./product-edit-sheet";

type SeasonFilter = "all" | "year_round" | "seasonal" | string;
type StatusFilter = "all" | "active" | "inactive";

const STATUS_BADGES = {
  always: null,
  active: {
    label: "Vigente",
    className: "bg-ok/15 text-accent-foreground border-ok/30",
  },
  upcoming: {
    label: "Próxima",
    className:
      "bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800/60",
  },
  expired: {
    label: "Fuera de fecha",
    className: "bg-muted text-muted-foreground border-border",
  },
} as const;

export function ProductList({
  categoryId,
  categorySlug,
  products: initialProducts,
}: {
  categoryId: string;
  categorySlug: string;
  products: AdminProduct[];
}) {
  const router = useRouter();
  const [products, setOptimisticProducts] = useOptimistic(initialProducts);
  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState<AdminProduct | "new" | null>(null);
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [seasonFilter, setSeasonFilter] = useState<SeasonFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  // Temporadas presentes en esta categoría para construir los filtros dinámicos.
  const presentSeasons = useMemo(() => {
    const seen = new Set<string>();
    for (const p of products) {
      if (p.season?.trim()) seen.add(p.season.trim());
    }
    return Array.from(seen);
  }, [products]);

  const isFiltered = query.trim() !== "" || seasonFilter !== "all" || statusFilter !== "all";

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !(p.description ?? "").toLowerCase().includes(q)) {
        return false;
      }
      if (statusFilter === "active" && !p.active) return false;
      if (statusFilter === "inactive" && p.active) return false;

      if (seasonFilter === "year_round" && p.season?.trim()) return false;
      if (seasonFilter === "seasonal" && !p.season?.trim()) return false;
      if (
        seasonFilter !== "all" &&
        seasonFilter !== "year_round" &&
        seasonFilter !== "seasonal" &&
        p.season?.trim() !== seasonFilter
      ) {
        return false;
      }
      return true;
    });
  }, [products, query, seasonFilter, statusFilter]);

  function commitOrder(next: AdminProduct[]) {
    setActionError(null);
    startTransition(async () => {
      setOptimisticProducts(next);
      const result = await reorderProducts(
        categoryId,
        categorySlug,
        next.map((p) => p.id)
      );
      if (result?.error) {
        setActionError(result.error);
        return;
      }
      router.refresh();
    });
  }

  function handleToggle(productId: string, active: boolean) {
    setActionError(null);
    startTransition(async () => {
      setOptimisticProducts(
        products.map((p) => (p.id === productId ? { ...p, active } : p))
      );
      try {
        await toggleProductActive(productId, categorySlug, active);
        router.refresh();
      } catch (err) {
        setActionError(err instanceof Error ? err.message : "No se pudo actualizar el producto.");
      }
    });
  }

  async function handleImageChange(productId: string, file: File | undefined) {
    if (!file) return;
    setActionError(null);
    setUploadingId(productId);

    const formData = new FormData();
    formData.set("productId", productId);
    formData.set("categorySlug", categorySlug);
    formData.set("file", file);

    const result = await uploadProductImage(formData);
    setUploadingId(null);

    if (result?.error) {
      setActionError(result.error);
      return;
    }
    router.refresh();
  }

  const {
    listRef,
    registerItemRef,
    draggingId,
    statusMessage,
    onHandlePointerDown,
    moveByStep,
  } = useVerticalReorder({
    items: products,
    disabled: isPending || isFiltered,
    onCommit: commitOrder,
  });

  function resetFilters() {
    setQuery("");
    setSeasonFilter("all");
    setStatusFilter("all");
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Barra de controles: búsqueda, filtros por temporada, estado y CTA */}
      <div className="flex flex-col gap-3 rounded-[22px] border border-border bg-card p-4 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar producto..."
              aria-label="Buscar producto"
              className="h-10 rounded-xl bg-background pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filtrar por estado"
              className="inline-flex rounded-xl border border-border bg-background p-0.5 text-xs font-semibold"
            >
              {(
                [
                  { id: "all", label: "Todos" },
                  { id: "active", label: "Activos" },
                  { id: "inactive", label: "Inactivos" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-[9px] px-2.5 py-1.5 transition ${
                    statusFilter === tab.id
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setEditing("new")}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90 active:translate-y-px"
            >
              <Plus className="size-4 stroke-[2.5]" /> Nuevo producto
            </button>
          </div>
        </div>

        {/* Filtros por temporada */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">
            <CalendarRange className="size-3.5 text-primary" /> Temporada:
          </span>

          {(
            [
              { id: "all", label: "Todas" },
              { id: "year_round", label: "Todo el año" },
              { id: "seasonal", label: "Solo temporada" },
            ] as const
          ).map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setSeasonFilter(chip.id)}
              aria-pressed={seasonFilter === chip.id}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                seasonFilter === chip.id
                  ? "border-deep bg-deep text-lime"
                  : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
              }`}
            >
              {chip.label}
            </button>
          ))}

          {presentSeasons.map((key) => {
            const meta = getSeasonMeta(key);
            if (!meta) return null;
            const active = seasonFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSeasonFilter(active ? "all" : key)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-soft/60 text-accent-foreground hover:border-primary/60"
                }`}
              >
                <CategoryIcon name={meta.icon} className="size-3" />
                {meta.shortLabel}
              </button>
            );
          })}

          {isFiltered && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-accent-foreground hover:bg-soft"
            >
              <X className="size-3" /> Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {/* Ayuda de reordenamiento */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <GripVertical className="size-3.5 text-primary" />
          {isFiltered
            ? "Quita los filtros para arrastrar y cambiar el orden de los productos en pantalla."
            : "Arrastra el ícono o usa las flechas para cambiar el orden en que se muestran en la tienda."}
        </span>
        {isPending && (
          <span className="rounded-full bg-soft px-2.5 py-0.5 font-semibold text-accent-foreground">
            Guardando cambios...
          </span>
        )}
      </div>

      {actionError && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2 text-sm text-destructive">
          {actionError}
        </p>
      )}

      <p role="status" className="sr-only">
        {statusMessage}
      </p>

      <div ref={listRef} className="reorder-list flex flex-col gap-3">
        {visibleProducts.map((product) => {
          const globalIndex = products.findIndex((p) => p.id === product.id);
          const imageUrl = productImageUrl(product.image_path);
          const seasonMeta = getSeasonMeta(product.season);
          const seasonStatus = getSeasonStatus(product);
          const seasonStatusBadge = STATUS_BADGES[seasonStatus];
          const seasonWindow = formatSeasonWindow(product.season_start, product.season_end);
          const isDragging = draggingId === product.id;

          return (
            <div
              key={product.id}
              ref={registerItemRef(product.id)}
              className={`group flex flex-wrap items-center gap-3 rounded-[22px] border bg-card p-3.5 transition-shadow sm:flex-nowrap sm:gap-4 sm:p-4 ${
                isDragging
                  ? "border-primary shadow-2xl ring-2 ring-primary/30"
                  : product.active
                    ? "border-border hover:border-primary/50 hover:shadow-md"
                    : "border-border/80 opacity-70"
              }`}
            >
              {/* Controles de orden */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onPointerDown={onHandlePointerDown(product.id, globalIndex)}
                  disabled={isPending || isFiltered}
                  aria-label={`Arrastrar ${product.name} para cambiar el orden`}
                  title={
                    isFiltered
                      ? "Quita los filtros para reordenar"
                      : "Arrastra para cambiar el orden"
                  }
                  className="reorder-handle grid size-9 place-items-center rounded-xl border border-border bg-soft/60 text-accent-foreground transition hover:border-primary hover:bg-soft focus-visible:ring-2 focus-visible:ring-primary/50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <GripVertical className="size-4" />
                </button>

                <div className="flex flex-col overflow-hidden rounded-lg border border-border bg-background">
                  <button
                    type="button"
                    disabled={isPending || isFiltered || globalIndex === 0}
                    onClick={() => moveByStep(globalIndex, "up")}
                    aria-label={`Subir ${product.name}`}
                    className="grid size-5 place-items-center text-muted-foreground transition hover:bg-soft hover:text-accent-foreground disabled:opacity-30"
                  >
                    <ArrowUp className="size-3" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending || isFiltered || globalIndex === products.length - 1}
                    onClick={() => moveByStep(globalIndex, "down")}
                    aria-label={`Bajar ${product.name}`}
                    className="grid size-5 place-items-center border-t border-border text-muted-foreground transition hover:bg-soft hover:text-accent-foreground disabled:opacity-30"
                  >
                    <ArrowDown className="size-3" />
                  </button>
                </div>
              </div>

              {/* Foto del producto con subida rápida */}
              <button
                type="button"
                onClick={() => fileInputs.current[product.id]?.click()}
                className="group/img relative grid size-18 shrink-0 place-items-center overflow-hidden rounded-2xl border border-border bg-soft transition hover:border-primary"
                aria-label={`Cambiar imagen de ${product.name}`}
              >
                {imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageUrl} alt={product.name} className="size-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center gap-0.5 text-accent-foreground/70">
                    <ImagePlus className="size-5" />
                    <span className="text-[10px] font-semibold">Foto</span>
                  </div>
                )}
                <span className="absolute inset-x-0 bottom-0 bg-deep/85 py-0.5 text-[10px] font-semibold text-lime opacity-0 transition group-hover/img:opacity-100">
                  Cambiar
                </span>
                {uploadingId === product.id && (
                  <div className="absolute inset-0 grid place-items-center bg-deep/80 text-[11px] font-semibold text-lime">
                    Subiendo…
                  </div>
                )}
              </button>
              <input
                ref={(el) => {
                  fileInputs.current[product.id] = el;
                }}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageChange(product.id, e.target.files?.[0])}
              />

              {/* Información del producto y etiquetas de temporada */}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md bg-soft px-1.5 py-0.5 font-heading text-[11px] font-bold text-accent-foreground">
                    #{globalIndex + 1}
                  </span>
                  <span className="truncate font-heading text-base font-bold text-foreground">
                    {product.name}
                  </span>
                  {product.badge && (
                    <span className="rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-bold text-[#12291c]">
                      {product.badge}
                    </span>
                  )}
                  {!product.active && (
                    <span className="rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                      Inactivo
                    </span>
                  )}
                </div>

                {product.description && (
                  <p className="line-clamp-1 text-xs text-muted-foreground">
                    {product.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-foreground">
                    {money(product.base_price)}{" "}
                    <span className="font-normal text-muted-foreground">
                      / {product.unit} · mín. {product.min_qty}
                    </span>
                  </span>

                  {seasonMeta ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold ${seasonMeta.pillClass}`}
                    >
                      <CategoryIcon name={seasonMeta.icon} className="size-3" />
                      {seasonMeta.shortLabel}
                      {seasonWindow && <span className="font-medium opacity-85">· {seasonWindow}</span>}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      Todo el año
                    </span>
                  )}

                  {seasonMeta && seasonStatusBadge && (
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${seasonStatusBadge.className}`}
                    >
                      {seasonStatusBadge.label}
                    </span>
                  )}
                </div>
              </div>

              {/* Acciones derechas */}
              <div className="ml-auto flex shrink-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditing(product)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition hover:border-primary hover:bg-soft hover:text-accent-foreground"
                >
                  <Pencil className="size-3.5" />
                  <span>Editar</span>
                </button>

                <Switch
                  checked={product.active}
                  disabled={isPending}
                  onCheckedChange={(checked) => handleToggle(product.id, checked)}
                  aria-label={product.active ? `Desactivar ${product.name}` : `Activar ${product.name}`}
                />
              </div>
            </div>
          );
        })}

        {visibleProducts.length === 0 && (
          <div className="rounded-[22px] border border-dashed border-border bg-card p-10 text-center">
            <Sparkles className="mx-auto size-7 text-primary/60" />
            <p className="mt-2 font-heading text-base font-bold">
              {products.length === 0
                ? "Esta categoría no tiene productos todavía"
                : "No hay productos que coincidan con tus filtros"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {products.length === 0
                ? "Agrega el primer producto para que aparezca en el cotizador."
                : "Prueba con otra búsqueda o limpia los filtros de temporada."}
            </p>
            {isFiltered && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-soft px-3.5 py-2 text-xs font-bold text-accent-foreground hover:bg-primary hover:text-primary-foreground"
              >
                Ver todos los productos
              </button>
            )}
          </div>
        )}
      </div>

      <ProductEditSheet
        key={editing === "new" || editing === null ? (editing ?? "none") : editing.id}
        product={editing}
        categoryId={categoryId}
        categorySlug={categorySlug}
        onClose={() => setEditing(null)}
      />
    </div>
  );
}
