"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Pause, Play, Video } from "lucide-react";
import { workShowcaseItems } from "@/lib/config";
import { productImageUrl } from "@/lib/storage";
import { CategoryIcon } from "./category-icon";
import {
  CrossStitchPoint,
  CrossStitchStrip,
  RubberStampBadge,
  RubberStampRect,
  StitchRectOverlay,
} from "./stitch-effects";
import { SectionWaveDivider } from "./wave-divider";
import type { Category } from "@/lib/types";

const PANEL_STYLES = {
  cyan: {
    bg: "from-[#0d2810] via-[#134218] to-[#008400]",
    accent: "bg-[#00dd00] text-[#081c08]",
    iconBg: "bg-[#00dd00] text-[#081c08]",
  },
  deep: {
    bg: "from-[#111612] via-[#1b271d] to-[#0b310f]",
    accent: "bg-white text-[#111612]",
    iconBg: "bg-white text-[#008400]",
  },
  brand: {
    bg: "from-[#006e00] via-[#008f00] to-[#00b000]",
    accent: "bg-[#00dd00] text-[#081c08]",
    iconBg: "bg-[#111612] text-[#00dd00]",
  },
  coral: {
    bg: "from-[#132215] via-[#1c3320] to-[#0f2412]",
    accent: "bg-[#00dd00] text-[#081c08]",
    iconBg: "bg-[#00dd00] text-[#081c08]",
  },
} as const;

export function WorkShowcase({
  categories,
  availableVideos = [],
}: {
  categories: Category[];
  /** Nombres de archivos `.mp4` existentes dentro de `public/videos/`. */
  availableVideos?: string[];
}) {
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const availableSet = new Set(availableVideos);
  const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));

  useEffect(() => {
    for (const vid of videoRefs.current) {
      if (!vid) continue;
      if (isPlaying) {
        vid.play().catch(() => {
          // Ignorar bloqueo de autoplay si el navegador lo restringe.
        });
      } else {
        vid.pause();
      }
    }
  }, [isPlaying]);

  return (
    <section id="trabajos" className="pb-6 sm:pb-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#00c800]/35 bg-soft px-3 py-0.5 text-[11px] font-bold tracking-wide text-[#007500] uppercase">
            <Video className="size-3.5 text-[#008400]" /> Taller en acción
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-heading text-[1.9rem] leading-tight font-extrabold tracking-tight sm:text-[2.3rem]">
              Demostración de trabajo
            </h2>
            <CrossStitchStrip colors={["#00c800", "#111612", "#008400"]} size={12} />
          </div>
        </div>
        <p className="max-w-[40ch] text-sm font-medium text-muted-foreground">
          Máquinas y equipo trabajando en cada área: bordado, sellos, stickers y botón.
        </p>
      </div>

      {/* Collage vertical de 4 columnas a sangre completa con botón central Play/Pause (como en el video de referencia) */}
      <div
        className={`relative overflow-hidden rounded-[28px] border border-border bg-[#111612] shadow-[0_22px_50px_-24px_rgba(17,22,18,0.4)] ${
          isPlaying ? "" : "urdi-collage-paused"
        }`}
      >
        {/* Botón flotante central Play / Pause sincronizado para las 4 áreas */}
        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          aria-label={isPlaying ? "Pausar collage de videos" : "Reproducir collage de videos"}
          className="absolute top-1/2 left-1/2 z-30 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/35 bg-[#111612]/65 text-white shadow-[0_12px_30px_rgba(0,0,0,0.45)] backdrop-blur-md transition hover:scale-110 hover:border-[#00dd00] hover:bg-[#00dd00] hover:text-[#081c08] active:scale-95 sm:size-16"
        >
          {isPlaying ? (
            <Pause className="size-6 fill-current" />
          ) : (
            <Play className="size-6 translate-x-0.5 fill-current" />
          )}
        </button>

        {/* 4 paneles verticales 9:16 lado a lado separados por finas divisiones blancas */}
        <div className="grid grid-cols-2 gap-[3px] bg-white sm:grid-cols-2 lg:grid-cols-4">
          {workShowcaseItems.map((item, idx) => {
            const matchedCategory =
              categoryBySlug.get(item.slug) ??
              categories.find(
                (c) =>
                  c.slug.includes("boton") &&
                  (item.slug.includes("boton") || item.title.toLowerCase().includes("botón"))
              );
            const firstPhoto =
              matchedCategory?.products.find((p) => Boolean(p.image_path))?.image_path ?? null;
            const imageUrl = productImageUrl(firstPhoto);
            const hasVideo = availableSet.has(item.videoFile);
            const href = matchedCategory ? `/categoria/${matchedCategory.slug}` : "/#categorias";
            const style = PANEL_STYLES[item.accent];
            const isEmbroidery =
              item.slug === "bordados" || item.title.toLowerCase().includes("bordad");
            const isStamp = item.slug === "sellos" || item.title.toLowerCase().includes("sello");

            return (
              <Link
                key={item.title}
                href={href}
                className={`group relative flex h-[340px] flex-col justify-between overflow-hidden bg-gradient-to-b sm:h-[440px] lg:h-[520px] ${style.bg}`}
              >
                {/* Capa de video real (cuando el cliente suba public/videos/<area>.mp4) o foto con movimiento Ken Burns */}
                {hasVideo ? (
                  <video
                    ref={(el) => {
                      videoRefs.current[idx] = el;
                    }}
                    src={`/videos/${item.videoFile}`}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageUrl}
                    alt={item.title}
                    loading="lazy"
                    style={{ animationDelay: `${idx * -2.8}s` }}
                    className="urdi-ken-burns absolute inset-0 size-full object-cover"
                  />
                ) : (
                  <div
                    style={{ animationDelay: `${idx * -2.8}s` }}
                    className="urdi-ken-burns pointer-events-none absolute inset-0 grid place-items-center"
                  >
                    <span
                      className={`grid size-20 place-items-center rounded-3xl shadow-xl sm:size-24 ${style.iconBg}`}
                    >
                      <CategoryIcon name={item.icon} className="size-10 sm:size-12" />
                    </span>
                  </div>
                )}

                {/* Veladura inferior elegante para garantizar lectura sobre cualquier video o foto */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081409]/90 via-[#081409]/15 to-[#081409]/30 transition duration-300 group-hover:from-[#081409]/75"
                />

                {/* Detalles animados de bordado y sello en sus columnas */}
                {isEmbroidery && (
                  <>
                    <StitchRectOverlay
                      color="#00dd00"
                      radius={12}
                      inset={10}
                      strokeWidth={1.6}
                      dash="7 5"
                      className="z-10 opacity-85"
                    />
                    <CrossStitchPoint
                      color="#00dd00"
                      size={14}
                      delay="0s"
                      className="pointer-events-none absolute top-4 right-4 z-10"
                    />
                  </>
                )}

                {isStamp && (
                  <>
                    <RubberStampBadge
                      topText="URDI"
                      centerText="SELLOS"
                      bottomText="TALLER"
                      color="#00dd00"
                      size={70}
                      rotate="10deg"
                      delay="0.2s"
                      className="absolute top-3.5 right-3.5 z-10"
                    />
                    <RubberStampRect
                      label="GRABADO LÁSER"
                      color="#ffffff"
                      rotate="-4deg"
                      delay="2.2s"
                      className="absolute bottom-24 left-4 z-10 bg-[#111612]/70"
                    />
                  </>
                )}

                {/* Encabezado sutil superior de cada strip */}
                <div className="relative z-10 flex items-center justify-between p-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111612]/65 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-white uppercase backdrop-blur-sm">
                    <span
                      className={`size-1.5 rounded-full ${
                        isPlaying ? "animate-pulse bg-[#00dd00]" : "bg-white/50"
                      }`}
                    />
                    {hasVideo ? "En taller" : `Área 0${idx + 1}`}
                  </span>
                </div>

                {/* Pie flotante limpio con nombre del área y acceso directo */}
                <div className="relative z-10 flex flex-col gap-1.5 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                      {item.title}
                    </h3>
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-full shadow-sm transition group-hover:scale-110 ${style.accent}`}
                    >
                      <ArrowUpRight className="size-4" />
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-white/80">
                    {item.caption}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <SectionWaveDivider accent="#00c800" flip className="mt-8 sm:mt-10" />
    </section>
  );
}
