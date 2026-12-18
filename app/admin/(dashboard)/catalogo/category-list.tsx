"use client";

import { useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  CalendarRange,
  ChevronRight,
  GripVertical,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { CategoryIcon } from "@/components/cotizador/category-icon";
import type { AdminCategory } from "@/lib/catalog";
import { useVerticalReorder } from "@/lib/use-vertical-reorder";
import { reorderCategories, toggleCategoryActive } from "./actions";

export function CategoryList({ initialCategories }: { initialCategories: AdminCategory[] }) {
  const router = useRouter();
  const [categories, setOptimisticCategories] = useOptimistic(initialCategories);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function commitOrder(next: AdminCategory[]) {
    setError(null);
    startTransition(async () => {
      setOptimisticCategories(next);
      const result = await reorderCategories(next.map((c) => c.id));
      if (result?.error) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  function handleToggle(categoryId: string, active: boolean) {
    setError(null);
    startTransition(async () => {
      setOptimisticCategories(
        categories.map((c) => (c.id === categoryId ? { ...c, active } : c))
      );
      try {
        await toggleCategoryActive(categoryId, active);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "No se pudo actualizar la categoría.");
      }
    });
  }

  const {
    listRef,
    registerItemRef,
    draggingId,
    statusMessage,
    onHandlePointerDown,
    moveByStep,
  } = useVerticalReorder({
    items: categories,
    disabled: isPending,
    onCommit: commitOrder,
  });

  if (categories.length === 0) {
    return (
      <div className="rounded-[24px] border border-dashed border-border bg-card p-10 text-center">
        <p className="font-heading text-lg font-bold">Todavía no hay categorías</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Crea tu primera categoría con el botón superior para empezar a cargar productos.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <GripVertical className="size-3.5 text-cyan" />
          Arrastra o usa las flechas para definir el orden en que aparecen las categorías en la portada.
        </span>
        {isPending && (
          <span className="rounded-full bg-cyan-soft px-2.5 py-0.5 font-bold text-cyan-foreground">
            Guardando orden...
          </span>
        )}
      </div>

      {error && (
        <p className="rounded-xl border border-coral/35 bg-coral-soft px-3.5 py-2 text-sm font-medium text-coral-foreground">
          {error}
        </p>
      )}

      <p role="status" className="sr-only">
        {statusMessage}
      </p>

      <div ref={listRef} className="reorder-list flex flex-col gap-3">
        {categories.map((category, index) => {
          const isDragging = draggingId === category.id;

          return (
            <div
              key={category.id}
              ref={registerItemRef(category.id)}
              className={`group relative flex flex-wrap items-center gap-3 rounded-[22px] border bg-card p-4 transition-shadow sm:flex-nowrap sm:gap-4 ${isDragging
                ? "border-cyan shadow-2xl ring-2 ring-cyan/35"
                : category.active
                  ? "border-border hover:border-brand/60 hover:shadow-md"
                  : "border-border/80 opacity-75"
                }`}
            >
              {/* Controles de orden: mango drag + botones accesibles */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onPointerDown={onHandlePointerDown(category.id, index)}
                  disabled={isPending}
                  aria-label={`Arrastrar ${category.name} para reordenar`}
                  title="Arrastra para cambiar el orden"
                  className="reorder-handle grid size-9 place-items-center rounded-xl border-2 border-border bg-soft/60 text-accent-foreground transition hover:border-cyan hover:bg-cyan-soft hover:text-cyan-foreground focus-visible:ring-2 focus-visible:ring-cyan/50"
                >
                  <GripVertical className="size-4" />
                </button>

                <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-background">
                  <button
                    type="button"
                    disabled={isPending || index === 0}
                    onClick={() => moveByStep(index, "up")}
                    aria-label={`Subir ${category.name}`}
                    className="grid size-5 place-items-center text-muted-foreground transition hover:bg-cyan-soft hover:text-cyan-foreground disabled:opacity-30"
                  >
                    <ArrowUp className="size-3" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending || index === categories.length - 1}
                    onClick={() => moveByStep(index, "down")}
                    aria-label={`Bajar ${category.name}`}
                    className="grid size-5 place-items-center border-t border-border text-muted-foreground transition hover:bg-cyan-soft hover:text-cyan-foreground disabled:opacity-30"
                  >
                    <ArrowDown className="size-3" />
                  </button>
                </div>
              </div>

              {/* Contenido principal enlazado a los productos de la categoría */}
              <Link
                href={`/admin/catalogo/${category.slug}`}
                className="flex min-w-0 flex-1 items-center gap-3.5"
              >
                <span
                  className={`grid size-13 shrink-0 place-items-center rounded-2xl transition ${category.active
                    ? "bg-soft text-brand group-hover:bg-brand group-hover:text-brand-foreground"
                    : "bg-muted text-muted-foreground"
                    }`}
                >
                  <CategoryIcon name={category.icon} className="size-6" />
                </span>

                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-cyan-soft px-1.5 py-0.5 font-heading text-[11px] font-extrabold text-cyan-foreground">
                      #{index + 1}
                    </span>
                    <span className="truncate font-heading text-lg font-bold text-foreground">
                      {category.name}
                    </span>
                    {category.badge && (
                      <span className="rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-extrabold text-[#0f2419]">
                        {category.badge}
                      </span>
                    )}
                    {!category.active && (
                      <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                        Oculta
                      </span>
                    )}
                  </div>

                  {category.description && (
                    <p className="line-clamp-1 text-sm text-muted-foreground">
                      {category.description}
                    </p>
                  )}

                  <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs font-medium text-muted-foreground">
                    <span>
                      <b className="text-foreground">{category.product_count}</b> producto
                      {category.product_count === 1 ? "" : "s"}
                    </span>
                    {category.seasonal_count > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-coral/30 bg-coral-soft px-2 py-0.5 text-[11px] font-bold text-coral-foreground">
                        <CalendarRange className="size-3" />
                        {category.seasonal_count} de temporada
                      </span>
                    )}
                  </div>
                </div>
              </Link>

              {/* Acciones derechas: activar/desactivar + entrar */}
              <div className="ml-auto flex shrink-0 items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="hidden text-xs font-semibold text-muted-foreground md:inline">
                    {category.active ? "Visible" : "Oculta"}
                  </span>
                  <Switch
                    checked={category.active}
                    disabled={isPending}
                    onCheckedChange={(checked) => handleToggle(category.id, checked)}
                    aria-label={category.active ? `Ocultar ${category.name}` : `Mostrar ${category.name}`}
                  />
                </div>

                <Link
                  href={`/admin/catalogo/${category.slug}`}
                  className="inline-flex items-center gap-1 rounded-full border-2 border-brand/25 bg-soft px-3.5 py-1.5 text-xs font-bold text-accent-foreground transition hover:border-brand hover:bg-brand hover:text-brand-foreground"
                >
                  Productos <ChevronRight className="size-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
