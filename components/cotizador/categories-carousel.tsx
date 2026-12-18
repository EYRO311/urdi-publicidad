"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarRange, ChevronLeft, ChevronRight, Hand } from "lucide-react";
import { CategoryIcon } from "./category-icon";
import { SectionWaveDivider } from "./wave-divider";
import { money } from "@/lib/format";
import { productImageUrl } from "@/lib/storage";
import type { Category } from "@/lib/types";

const FULLBLEED_CARD_THEMES = [
  {
    bg: "from-[#0a260c] via-[#0e3f12] to-[#008400]",
    iconWrap: "bg-[#00dd00] text-[#081c08]",
    titleOnFallback: "text-white",
  },
  {
    bg: "from-[#eefbee] via-[#f7fdf7] to-[#d6fad6]",
    iconWrap: "bg-[#111612] text-[#00dd00]",
    titleOnFallback: "text-[#111612]",
  },
  {
    bg: "from-[#111612] via-[#19241b] to-[#0d2e10]",
    iconWrap: "bg-[#00dd00] text-[#081c08]",
    titleOnFallback: "text-white",
  },
  {
    bg: "from-[#008400] via-[#009c00] to-[#00b800]",
    iconWrap: "bg-white text-[#008400]",
    titleOnFallback: "text-white",
  },
] as const;

export function CategoriesCarousel({ categories }: { categories: Category[] }) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const hoveringRef = useRef(false);
  const focusedRef = useRef(false);
  const inertiaRef = useRef(0);
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    startScrollLeft: 0,
    moved: false,
    blockClickUntil: 0,
  });
  const [isDragging, setIsDragging] = useState(false);

  // 3 copias para permitir deslizamiento infinito fluido hacia izquierda y derecha sin cortes.
  const loopItems = categories.length > 0 ? [...categories, ...categories, ...categories] : [];

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || categories.length === 0) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Arrancar en el segmento central para poder arrastrar en ambas direcciones de inmediato.
    const initSegment = el.scrollWidth / 3;
    if (initSegment > 0 && el.scrollLeft < 10) {
      el.scrollLeft = initSegment;
    }

    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = performance.now();

    const wrapScroll = () => {
      const seg = el.scrollWidth / 3;
      if (seg <= 0) return;
      if (el.scrollLeft < seg * 0.5) {
        el.scrollLeft += seg;
      } else if (el.scrollLeft >= seg * 1.5) {
        el.scrollLeft -= seg;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;

      if (!dragRef.current.active && el.scrollWidth > el.clientWidth) {
        // 1. Inercia suave después de soltar un arrastre (física real estilo video de referencia).
        if (Math.abs(inertiaRef.current) > 0.04) {
          el.scrollLeft += inertiaRef.current * dt;
          inertiaRef.current *= Math.pow(0.93, dt / 16);
          el.style.setProperty(
            "--drag-tilt",
            `${Math.max(-2.5, Math.min(2.5, inertiaRef.current * 2.2))}deg`
          );
          wrapScroll();
        } else {
          inertiaRef.current = 0;
          el.style.setProperty("--drag-tilt", "0deg");
          // 2. Deslizamiento infinito continuo (baja velocidad al pasar el mouse para poder tocar cómodo).
          if (!focusedRef.current) {
            const speedPxPerSec = hoveringRef.current ? 18 : 62;
            el.scrollLeft += (speedPxPerSec * dt) / 1000;
            wrapScroll();
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, [categories.length]);

  function handleStep(direction: "prev" | "next") {
    const el = scrollerRef.current;
    if (!el) return;
    // Aplica impulso de inercia suave para avanzar/retroceder una tarjeta grande.
    inertiaRef.current = direction === "next" ? 1.7 : -1.7;
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;

    inertiaRef.current = 0;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      startScrollLeft: el.scrollLeft,
      moved: false,
      blockClickUntil: dragRef.current.blockClickUntil,
    };

    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // Algunos navegadores táctiles no requieren capture explícito.
    }
    setIsDragging(true);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = scrollerRef.current;
    if (!el || !dragRef.current.active) return;

    const now = performance.now();
    const totalDx = e.clientX - dragRef.current.startX;
    const stepDx = e.clientX - dragRef.current.lastX;
    const dt = Math.max(8, now - dragRef.current.lastTime);

    if (Math.abs(totalDx) > 5) {
      dragRef.current.moved = true;
    }

    el.scrollLeft -= stepDx;

    // Envolver sin saltos durante el arrastre continuo.
    const seg = el.scrollWidth / 3;
    if (seg > 0) {
      if (el.scrollLeft < seg * 0.25) el.scrollLeft += seg;
      if (el.scrollLeft > seg * 1.75) el.scrollLeft -= seg;
    }

    // Guardar velocidad instantánea (px/ms) para la inercia al soltar y la inclinación táctil.
    const vx = -stepDx / dt;
    inertiaRef.current = Math.max(-2.6, Math.min(2.6, vx));
    el.style.setProperty(
      "--drag-tilt",
      `${Math.max(-2.5, Math.min(2.5, -vx * 2.5))}deg`
    );

    dragRef.current.lastX = e.clientX;
    dragRef.current.lastTime = now;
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
    }
    dragRef.current.active = false;
    dragRef.current.pointerId = -1;
    setIsDragging(false);

    // Si el usuario soltó sin impulso reciente, limpiar inercia residual.
    if (performance.now() - dragRef.current.lastTime > 80) {
      inertiaRef.current = 0;
    }
    if (e.type === "pointercancel") {
      inertiaRef.current = 0;
    }
  }

  if (categories.length === 0) return null;

  return (
    <section id="categorias" className="pt-8 pb-6 sm:pt-12 sm:pb-8">
      <div className="mb-6 flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-between sm:text-left">
        <div>
          <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#00c800]/35 bg-soft px-3 py-0.5 text-[11px] font-bold tracking-wide text-[#007500] uppercase">
            <Hand className="size-3 text-[#008400]" />
            Agarra y desliza infinitamente
          </span>
          <h2 className="font-heading text-[2rem] leading-tight font-extrabold tracking-tight text-foreground sm:text-[2.5rem]">
            Productos
          </h2>
        </div>

        <div className="flex items-center gap-2">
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

      {/* Vitrina infinita a ancho completo (edge-to-edge) con física de arrastre e inercia */}
      <div className="relative left-1/2 w-screen -translate-x-1/2">
        <div
          ref={scrollerRef}
          onMouseEnter={() => {
            hoveringRef.current = true;
          }}
          onMouseLeave={() => {
            hoveringRef.current = false;
          }}
          onFocus={() => {
            focusedRef.current = true;
          }}
          onBlur={() => {
            focusedRef.current = false;
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onDragStart={(e) => e.preventDefault()}
          aria-label="Carrusel infinito de productos"
          data-dragging={isDragging}
          className="urdi-grab-track flex touch-pan-y gap-4 overflow-x-auto px-5 py-5 [scrollbar-width:none] sm:gap-5 sm:px-8 [&::-webkit-scrollbar]:hidden"
        >
          {loopItems.map((category, idx) => {
            const isDuplicate = idx >= categories.length;
            const minPrice = category.products.length
              ? Math.min(...category.products.map((p) => p.base_price))
              : 0;
            const hasSeasonal = category.products.some((p) => Boolean(p.season?.trim()));
            const firstPhoto =
              category.products.find((p) => Boolean(p.image_path))?.image_path ?? null;
            const imageUrl = productImageUrl(firstPhoto);
            const theme = FULLBLEED_CARD_THEMES[idx % FULLBLEED_CARD_THEMES.length];

            return (
              <Link
                key={`${category.id}-${idx}`}
                href={`/categoria/${category.slug}`}
                aria-hidden={isDuplicate}
                tabIndex={isDuplicate ? -1 : 0}
                draggable={false}
                onClick={(e) => {
                  if (
                    dragRef.current.moved ||
                    performance.now() < dragRef.current.blockClickUntil
                  ) {
                    e.preventDefault();
                  }
                }}
                className={`urdi-grab-card group relative flex h-[360px] w-[260px] shrink-0 flex-col justify-between overflow-hidden rounded-[28px] border border-border/80 bg-gradient-to-br shadow-[0_18px_40px_-20px_rgba(17,22,18,0.28)] hover:border-[#00dd00] hover:shadow-[0_26px_52px_-20px_rgba(0,160,0,0.3)] sm:h-[405px] sm:w-[305px] lg:h-[440px] lg:w-[330px] ${theme.bg}`}
              >
                {/* Imagen a sangre completa ocupando todo el recuadro grande */}
                {imageUrl ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageUrl}
                      alt={category.name}
                      loading="lazy"
                      draggable={false}
                      className="pointer-events-none absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081c08]/80 via-[#081c08]/10 to-transparent"
                    />
                  </>
                ) : (
                  <div className="pointer-events-none absolute inset-0 grid place-items-center">
                    <div className="flex flex-col items-center gap-4">
                      <span
                        className={`grid size-20 place-items-center rounded-[24px] shadow-lg transition duration-300 group-hover:scale-110 sm:size-24 ${theme.iconWrap}`}
                      >
                        <CategoryIcon name={category.icon} className="size-10 sm:size-12" />
                      </span>
                      <span
                        className={`font-heading text-xl font-extrabold tracking-tight opacity-90 sm:text-2xl ${theme.titleOnFallback}`}
                      >
                        {category.name}
                      </span>
                    </div>
                  </div>
                )}

                {/* Etiqueta superior opcional */}
                <div className="relative z-10 flex items-start justify-end p-5">
                  {hasSeasonal ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-coral px-3 py-1 text-xs font-bold text-white shadow-sm">
                      <CalendarRange className="size-3.5" />
                      Temporada
                    </span>
                  ) : category.badge ? (
                    <span className="rounded-full bg-[#111612]/85 px-3 py-1 text-xs font-bold text-[#00dd00] backdrop-blur-sm">
                      {category.badge}
                    </span>
                  ) : null}
                </div>

                {/* Pie flotante estilo el video de referencia (pill brillante abajo a la izquierda + precio) */}
                <div className="relative z-10 flex items-end justify-between gap-3 p-5">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#00dd00] px-4 py-2 font-heading text-xs font-extrabold tracking-wide text-[#081c08] uppercase shadow-md transition group-hover:bg-white group-hover:text-[#111612] sm:px-5 sm:py-2.5 sm:text-sm">
                    <span>{category.name}</span>
                    <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                  </span>

                  <span className="rounded-full bg-white/92 px-3.5 py-1.5 text-xs font-bold tabular-nums text-[#111612] shadow-sm backdrop-blur-sm">
                    {minPrice > 0 ? `desde ${money(minPrice)}` : `${category.products.length} opc.`}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <SectionWaveDivider accent="#00c800" flip className="mt-6 sm:mt-8" />
    </section>
  );
}
