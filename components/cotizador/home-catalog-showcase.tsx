"use client";

import { useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { ArrowRight, CalendarRange, Check, ChevronLeft, ChevronRight, Flame } from "lucide-react";
import { BestsellerCard } from "./bestseller-card";
import { CategoryIcon } from "./category-icon";
import { useCart } from "./cart-context";
import { getSeasonMeta } from "@/lib/seasons";
import type { Category, Product, VolumeTier } from "@/lib/types";

type ShowcaseTab = "featured" | "seasonal" | string;

type FlattenedProduct = Product & {
  categoryName: string;
  categorySlug: string;
};

function runWithViewTransition(update: () => void) {
  if (
    typeof document !== "undefined" &&
    "startViewTransition" in document &&
    typeof document.startViewTransition === "function"
  ) {
    document.startViewTransition(() => {
      flushSync(update);
    });
  } else {
    update();
  }
}

export function HomeCatalogShowcase({
  categories,
  generalTiers,
}: {
  categories: Category[];
  generalTiers: VolumeTier[];
}) {
  const { addLine } = useCart();
  const allProducts = useMemo<FlattenedProduct[]>(
    () =>
      categories.flatMap((category) =>
        category.products.map((product) => ({
          ...product,
          categoryName: category.name,
          categorySlug: category.slug,
        }))
      ),
    [categories]
  );

  const seasonalProducts = useMemo(
    () => allProducts.filter((p) => Boolean(p.season?.trim())),
    [allProducts]
  );

  // Selección de más vendidos: prioriza productos con etiqueta o temporada y un representante de cada categoría.
  const featuredProducts = useMemo(() => {
    const picked: FlattenedProduct[] = [];
    const seen = new Set<string>();

    const add = (item: FlattenedProduct) => {
      if (seen.has(item.id)) return;
      seen.add(item.id);
      picked.push(item);
    };

    for (const p of allProducts) {
      if (p.badge || p.season?.trim()) add(p);
    }
    for (const category of categories) {
      const first = category.products[0];
      if (first) {
        add({ ...first, categoryName: category.name, categorySlug: category.slug });
      }
    }
    return picked.slice(0, 6);
  }, [allProducts, categories]);

  const [activeTab, setActiveTab] = useState<ShowcaseTab>("featured");
  const [statusMessage, setStatusMessage] = useState("");

  // Carrusel arrastrable con inercia (sin autoscroll continuo: las tarjetas tienen
  // botones de opciones y cantidad, un movimiento automático estorbaría al elegir).
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const inertiaRaf = useRef(0);
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    moved: false,
    blockClickUntil: 0,
  });
  const [isDragging, setIsDragging] = useState(false);

  function stopInertia() {
    if (inertiaRaf.current) {
      cancelAnimationFrame(inertiaRaf.current);
      inertiaRaf.current = 0;
    }
  }

  function runInertia(initialVelocity: number) {
    const el = scrollerRef.current;
    if (!el) return;
    let velocity = initialVelocity;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;
      el.scrollLeft += velocity * dt;
      velocity *= Math.pow(0.92, dt / 16);

      if (Math.abs(velocity) > 0.02) {
        inertiaRaf.current = requestAnimationFrame(step);
      } else {
        inertiaRaf.current = 0;
      }
    };

    inertiaRaf.current = requestAnimationFrame(step);
  }

  function handleStep(direction: "prev" | "next") {
    const el = scrollerRef.current;
    if (!el) return;
    stopInertia();
    const amount = Math.min(el.clientWidth * 0.85, 640);
    el.scrollBy({ left: direction === "next" ? amount : -amount, behavior: "smooth" });
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;

    stopInertia();
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      moved: false,
      blockClickUntil: dragRef.current.blockClickUntil,
    };

    // Ojo: NO capturar el puntero aquí. Capturarlo desde pointerdown reasigna
    // el mouseup/click al contenedor incluso en un tap sin arrastre, lo que
    // impide que el clic llegue al botón de la tarjeta. Se captura más abajo
    // solo cuando ya se confirmó un arrastre real.
    setIsDragging(true);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = scrollerRef.current;
    if (!el || !dragRef.current.active) return;

    const now = performance.now();
    const totalDx = e.clientX - dragRef.current.startX;
    const stepDx = e.clientX - dragRef.current.lastX;
    const dt = Math.max(8, now - dragRef.current.lastTime);

    if (Math.abs(totalDx) > 5 && !dragRef.current.moved) {
      dragRef.current.moved = true;
      try {
        el.setPointerCapture(dragRef.current.pointerId);
      } catch {
        // Algunos navegadores táctiles no requieren capture explícito.
      }
    }

    // Solo mueve el scroll una vez confirmado el arrastre: si se deja sin
    // condición, el jitter normal de un clic ya desplaza el carrusel por
    // debajo del cursor antes del mouseup, y el clic nunca llega al botón.
    if (dragRef.current.moved) {
      el.scrollLeft -= stepDx;
    }

    dragRef.current.lastX = e.clientX;
    dragRef.current.lastTime = now;
    (dragRef.current as typeof dragRef.current & { lastVelocity?: number }).lastVelocity =
      -stepDx / dt;
  }

  function handlePointerEnd(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active) return;
    const el = scrollerRef.current;
    if (el && dragRef.current.pointerId >= 0) {
      try {
        if (el.hasPointerCapture(dragRef.current.pointerId)) {
          el.releasePointerCapture(dragRef.current.pointerId);
        }
      } catch {
        // Ignorar si ya fue liberado.
      }
    }

    if (dragRef.current.moved) {
      dragRef.current.blockClickUntil = performance.now() + 180;
      const lastVelocity =
        (dragRef.current as typeof dragRef.current & { lastVelocity?: number }).lastVelocity ?? 0;
      if (e.type !== "pointercancel" && Math.abs(lastVelocity) > 0.05) {
        runInertia(Math.max(-2.6, Math.min(2.6, lastVelocity)));
      }
    }

    dragRef.current.active = false;
    dragRef.current.pointerId = -1;
    setIsDragging(false);
  }

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === activeTab) ?? null,
    [categories, activeTab]
  );

  const displayedProducts = useMemo(() => {
    if (activeTab === "featured") return featuredProducts;
    if (activeTab === "seasonal") return seasonalProducts;
    if (activeCategory) {
      return activeCategory.products.map((p) => ({
        ...p,
        categoryName: activeCategory.name,
        categorySlug: activeCategory.slug,
      }));
    }
    return featuredProducts;
  }, [activeTab, activeCategory, featuredProducts, seasonalProducts]);

  function handleTabSelect(nextTab: ShowcaseTab, label: string) {
    runWithViewTransition(() => {
      setActiveTab(nextTab);
    });
    setStatusMessage(`Mostrando ${label}.`);
  }

  if (allProducts.length === 0) return null;

  return (
    <section id="catalogo" className="py-12">
      <div className="mb-6 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
        <div className="flex flex-col items-start gap-2">
          <div className="flex items-center gap-2.5">
            <h2 className="font-heading text-[2rem] leading-tight font-extrabold tracking-tight text-foreground sm:text-[2.4rem]">
              Más vendidos
            </h2>
            <span
              aria-hidden
              className="inline-flex size-9 items-center justify-center rounded-full bg-gradient-to-tr from-[#ff4d1a] via-[#ff7a00] to-[#ffc400] text-white shadow-[0_6px_16px_-4px_rgba(255,90,26,0.55)]"
            >
              <Flame className="size-5 fill-current" />
            </span>
          </div>
          <p className="max-w-[54ch] text-sm text-muted-foreground sm:text-[15px]">
            Selecciona acabado y cantidad aquí mismo para agregar a tu cotización con descuento por
            mayoreo automático.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => handleStep("prev")}
            aria-label="Productos anteriores"
            className="grid size-11 place-items-center rounded-full border border-border bg-white text-foreground shadow-2xs transition hover:border-[#00dd00] hover:bg-soft hover:text-[#007500] active:scale-95"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => handleStep("next")}
            aria-label="Siguientes productos"
            className="grid size-11 place-items-center rounded-full border border-border bg-white text-foreground shadow-2xs transition hover:border-[#00dd00] hover:bg-soft hover:text-[#007500] active:scale-95"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>

      {/* Solo categorías para filtrar limpio y rápido */}
      <div className="mb-6 rounded-full border border-border bg-white p-1.5 shadow-[0_8px_22px_-16px_rgba(17,22,18,0.16)]">
        <div
          role="group"
          aria-label="Filtrar productos por categoría"
          className="flex snap-x snap-proximity items-center gap-1.5 overflow-x-auto px-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            aria-pressed={activeTab === "featured"}
            onClick={() => handleTabSelect("featured", "más vendidos")}
            className={`flex shrink-0 snap-start items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition active:scale-[0.98] ${
              activeTab === "featured"
                ? "bg-[#111612] text-white shadow-xs"
                : "text-muted-foreground hover:bg-soft hover:text-foreground"
            }`}
          >
            <Flame
              className={`size-3.5 ${
                activeTab === "featured" ? "fill-[#ff8a00] text-[#ff8a00]" : "text-[#ff6a00]"
              }`}
            />
            Más vendidos
          </button>

          {seasonalProducts.length > 0 && (
            <button
              type="button"
              aria-pressed={activeTab === "seasonal"}
              onClick={() => handleTabSelect("seasonal", "productos de temporada")}
              className={`flex shrink-0 snap-start items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-[0.98] ${
                activeTab === "seasonal"
                  ? "bg-coral text-white shadow-xs"
                  : "bg-coral-soft/65 text-coral-foreground hover:bg-coral-soft"
              }`}
            >
              {activeTab === "seasonal" ? (
                <Check className="size-3.5 stroke-[2.5]" />
              ) : (
                <CalendarRange className="size-3.5" />
              )}
              Temporada ({seasonalProducts.length})
            </button>
          )}

          {categories
            .filter((c) => c.products.length > 0)
            .map((category) => {
              const selected = activeTab === category.slug;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleTabSelect(category.slug, category.name)}
                  className={`flex shrink-0 snap-start items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition active:scale-[0.98] ${
                    selected
                      ? "bg-[#00dd00] text-[#081c08] shadow-xs"
                      : "text-foreground hover:bg-soft"
                  }`}
                >
                  {selected ? (
                    <Check className="size-3.5 stroke-[2.5]" />
                  ) : (
                    <CategoryIcon name={category.icon} className="size-3.5 text-[#008400]" />
                  )}
                  {category.name}
                </button>
              );
            })}
        </div>
      </div>

      <p role="status" className="sr-only">
        {statusMessage}
      </p>

      {/* Vitrina deslizable: arrastre con inercia al soltar, sin autoscroll continuo
          para no estorbar mientras el cliente elige opciones y cantidad. */}
      <div
        ref={scrollerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onDragStart={(e) => e.preventDefault()}
        aria-label="Vitrina deslizable de más vendidos"
        data-dragging={isDragging}
        className="urdi-grab-track flex touch-pan-y gap-5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {displayedProducts.map((product) => {
          const seasonMeta = getSeasonMeta(product.season);
          const badgeLabel = product.badge || seasonMeta?.shortLabel || "Más vendido";

          return (
            <div
              key={product.id}
              onClickCapture={(e) => {
                if (
                  dragRef.current.moved ||
                  performance.now() < dragRef.current.blockClickUntil
                ) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              <BestsellerCard
                product={product}
                categoryName={product.categoryName}
                generalTiers={generalTiers}
                badgeLabel={badgeLabel}
                onAdd={addLine}
              />
            </div>
          );
        })}
      </div>

      {activeCategory && (
        <div className="mt-8 flex justify-center">
          <Link
            href={`/categoria/${activeCategory.slug}`}
            className="group inline-flex items-center gap-2 rounded-full border border-border bg-white px-5 py-2.5 text-sm font-bold text-foreground shadow-2xs transition hover:border-[#00dd00] hover:bg-soft"
          >
            Ver página completa de {activeCategory.name}
            <ArrowRight className="size-4 text-[#008400] transition group-hover:translate-x-0.5" />
          </Link>
        </div>
      )}
    </section>
  );
}
