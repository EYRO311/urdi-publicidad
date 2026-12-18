import Link from "next/link";
import { ArrowRight, MessageCircle, MonitorCheck, Sparkles, Wand2 } from "lucide-react";
import { contact, heroTrustStrip, siteConfig } from "@/lib/config";
import { money } from "@/lib/format";
import { productImageUrl } from "@/lib/storage";
import { CategoryIcon } from "./category-icon";
import {
  CrossStitchPoint,
  CrossStitchStrip,
  RubberStampBadge,
  StitchRectOverlay,
} from "./stitch-effects";
import type { Category } from "@/lib/types";

// 6 cuadros del centro (grilla 3x2) en estilo verde eléctrico li.me, blanco puro y carbón.
const ARRIVAL_TILE_STYLES = [
  {
    card: "bg-[#00dd00] text-[#081c08] border-[#00c200]",
    iconBox: "bg-[#111612] text-[#00dd00]",
    meta: "text-[#081c08]/90",
  },
  {
    card: "bg-white text-foreground border-border hover:border-[#00dd00]",
    iconBox: "bg-[#00dd00] text-[#081c08]",
    meta: "text-[#007d00]",
  },
  {
    card: "bg-[#111612] text-white border-[#111612]",
    iconBox: "bg-[#00dd00] text-[#081c08]",
    meta: "text-[#00dd00]",
  },
  {
    card: "bg-white text-foreground border-border hover:border-[#00dd00]",
    iconBox: "bg-[#eefbee] text-[#007d00] border border-[#00c800]/30",
    meta: "text-[#007d00]",
  },
  {
    card: "bg-gradient-to-br from-[#008400] to-[#00a800] text-white border-[#008400]",
    iconBox: "bg-white text-[#008400]",
    meta: "text-white/95",
  },
  {
    card: "bg-white text-foreground border-border hover:border-[#00dd00]",
    iconBox: "bg-[#111612] text-[#00dd00]",
    meta: "text-[#007d00]",
  },
] as const;

const SPLIT_LINE_1 = ["Tu", "marca", "en", "cada", "detalle."];

export function Hero({
  categories,
  maxDiscountPct,
}: {
  categories: Category[];
  maxDiscountPct: number;
}) {
  const featured = categories.slice(0, 6);
  const waHref = `https://wa.me/52${contact.whatsapp}?text=${encodeURIComponent(
    `Hola ${siteConfig.name}, quiero asesoría para cotizar productos personalizados.`
  )}`;

  return (
    <section className="relative pt-10 pb-4 sm:pt-14 sm:pb-6">
      {/* Diseño de 3 bloques según boceto: Texto con Split Text (izq) · Grilla 3x2 con llegada secuencial (centro) · Tarjeta vertical Boceto digital (der) */}
      <div className="grid items-stretch gap-7 lg:grid-cols-[1.06fr_1.1fr_0.84fr] lg:gap-6">
        {/* Bloque 1: Titular con animación Split Text (video de referencia 1) + CTAs */}
        <div className="flex flex-col items-start justify-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/25 bg-card px-3.5 py-1 text-xs font-bold tracking-wide text-foreground shadow-2xs">
            <span className="grid size-4.5 place-items-center rounded-full bg-lime text-[#102414]">
              <Sparkles className="size-3" />
            </span>
            +20 años produciendo para marcas en CDMX
          </span>

          <h1
            aria-label="Tu marca en cada detalle. Personaliza al instante."
            className="font-heading text-[2.3rem] leading-[1.04] font-extrabold tracking-[-0.03em] text-foreground sm:text-[2.95rem]"
          >
            {SPLIT_LINE_1.map((word, idx) => (
              <span key={word} className="urdi-split-mask mr-[0.24em]">
                <span
                  className="urdi-split-word"
                  style={{ animationDelay: `${idx * 90}ms` }}
                >
                  {word}
                </span>
              </span>
            ))}
            <span className="urdi-split-mask mr-[0.24em]">
              <span
                className="urdi-split-word bg-gradient-to-r from-[#007d00] via-[#00b800] to-[#00dd00] bg-clip-text text-transparent"
                style={{ animationDelay: `${SPLIT_LINE_1.length * 90 + 60}ms` }}
              >
                Personaliza
              </span>
            </span>
            <span className="urdi-split-mask mt-1">
              <span
                className="urdi-split-word urdi-fabric-patch relative inline-block rounded-xl border border-[#00c800]/40 bg-soft px-3 py-0.5 text-[#007500] shadow-2xs"
                style={{ animationDelay: `${(SPLIT_LINE_1.length + 1) * 90 + 110}ms` }}
              >
                <StitchRectOverlay
                  color="#00c800"
                  radius={9}
                  inset={2.5}
                  strokeWidth={1.35}
                  dash="4 4"
                />
                <span className="relative z-10">al instante.</span>
              </span>
            </span>
          </h1>

          <div className="mt-4 flex items-center gap-2.5">
            <CrossStitchStrip
              colors={["#00c800", "#111612", "#008400", "#00dd00"]}
              size={12}
            />
            <span className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
              Bordados · Sellos · Stickers · Botones
            </span>
          </div>

          <p className="mt-3.5 max-w-[42ch] text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            {siteConfig.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/personalizar"
              className="group inline-flex items-center gap-2 rounded-full bg-[#00dd00] px-5.5 py-3 text-sm font-extrabold text-[#081c08] shadow-[0_10px_24px_-10px_rgba(0,200,0,0.65)] transition hover:-translate-y-0.5 hover:bg-[#111612] hover:text-[#00dd00] active:translate-y-0"
            >
              <Wand2 className="size-4" />
              Personalizar ahora
              <ArrowRight className="size-4 transition group-hover:translate-x-1" />
            </Link>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4.5 py-3 text-sm font-bold text-foreground shadow-2xs transition hover:-translate-y-0.5 hover:border-[#00c800] hover:bg-soft"
            >
              <MessageCircle className="size-4 text-[#00a800]" />
              WhatsApp
            </a>
          </div>
        </div>

        {/* Bloque 2 (centro): 6 cuadros en grilla 3x2 que van llegando uno a uno desde la derecha (video 2) */}
        <div className="relative flex items-center py-1" aria-label="Categorías destacadas">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-2 -z-10 rounded-[32px] bg-[radial-gradient(circle_at_30%_30%,rgba(0,221,0,0.2),transparent_60%),radial-gradient(circle_at_80%_75%,rgba(0,180,0,0.12),transparent_55%)] blur-md"
          />

          <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
            {featured.map((category, idx) => {
              const minPrice = category.products.length
                ? Math.min(...category.products.map((p) => p.base_price))
                : 0;
              const firstPhoto =
                category.products.find((p) => Boolean(p.image_path))?.image_path ?? null;
              const imageUrl = productImageUrl(firstPhoto);
              const variant = ARRIVAL_TILE_STYLES[idx % ARRIVAL_TILE_STYLES.length];

              return (
                <Link
                  key={category.id}
                  href={`/categoria/${category.slug}`}
                  style={{ "--arrive-delay": `${140 + idx * 130}ms` } as React.CSSProperties}
                  className={`urdi-tile-arrive group relative flex aspect-[4/4.6] flex-col justify-between overflow-hidden rounded-[20px] border-2 p-4.5 shadow-[0_14px_30px_-14px_rgba(16,36,20,0.34)] transition hover:-translate-y-1 hover:shadow-lg ${variant.card}`}
                >
                  {imageUrl ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imageUrl}
                        alt={category.name}
                        className="absolute inset-0 size-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <div
                        aria-hidden
                        className="absolute inset-0 bg-gradient-to-t from-[#102414]/88 via-[#102414]/25 to-transparent"
                      />
                    </>
                  ) : null}

                  <span
                    className={`relative z-10 grid size-10.5 place-items-center rounded-xl shadow-xs transition duration-200 group-hover:scale-105 ${variant.iconBox}`}
                  >
                    <CategoryIcon name={category.icon} className="size-5" />
                  </span>

                  <div className="relative z-10">
                    <div
                      className={`font-heading text-[15px] leading-tight font-extrabold sm:text-base ${
                        imageUrl ? "text-white" : ""
                      }`}
                    >
                      {category.name}
                    </div>
                    <div
                      className={`mt-1.5 flex items-center justify-between text-xs font-bold ${
                        imageUrl ? "text-lime" : variant.meta
                      }`}
                    >
                      <span className="tabular-nums">
                        {minPrice > 0 ? `desde ${money(minPrice)}` : `${category.products.length} opc.`}
                      </span>
                      <ArrowRight className="size-3 transition group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Bloque 3 (derecha): Tarjeta vertical destacada "Enviamos boceto digital antes de producción" */}
        <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[24px] border border-border bg-white p-6 shadow-[0_14px_34px_-18px_rgba(0,80,0,0.14)] transition hover:border-[#00c800]/60 hover:shadow-[0_18px_40px_-18px_rgba(0,180,0,0.2)]">
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#008400] via-[#00dd00] to-[#00b800]"
          />

          <RubberStampBadge
            topText="BOCETO"
            centerText="APROBADO"
            bottomText="GRATIS"
            color="#008400"
            size={68}
            rotate="-10deg"
            delay="0.6s"
            className="absolute top-5 right-3.5 hidden sm:block"
          />

          <div className="pt-1">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#111612] text-[#00dd00] shadow-xs">
                <MonitorCheck className="size-5.5" />
              </div>
              <span className="rounded-full bg-[#00dd00] px-2.5 py-0.5 text-[11px] font-extrabold text-[#081c08]">
                Sin costo extra
              </span>
            </div>

            <p className="font-heading text-xl leading-snug font-extrabold text-foreground">
              {siteConfig.heroProofTitle}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {siteConfig.heroProofDescription}
            </p>
          </div>

          <ul className="mt-5 flex flex-col gap-2.5 border-t border-border pt-4 text-xs font-semibold text-foreground">
            <li className="inline-flex items-center gap-2.5">
              <CrossStitchPoint color="#00c800" size={13} delay="0s" />
              Ajustes antes de imprimir o bordar
            </li>
            {maxDiscountPct > 0 && (
              <li className="inline-flex items-center gap-2.5">
                <CrossStitchPoint color="#008400" size={13} delay="0.6s" />
                Hasta {maxDiscountPct}% de descuento por volumen
              </li>
            )}
            <li className="inline-flex items-center gap-2.5">
              <CrossStitchPoint color="#111612" size={13} delay="1.2s" />
              Entrega en tienda física CDMX o envío
            </li>
          </ul>
        </div>
      </div>

      {/* Cinta corrediza horizontal entre el Hero y Productos ("Materiales Premium ✦ Asesoría en tus Proyectos") */}
      <div
        aria-label="Beneficios destacados"
        className="marquee -rotate-2 mt-9 rounded-2xl border border-brand/25 bg-card py-2.5 text-xs font-extrabold tracking-wide text-foreground uppercase shadow-2xs sm:mt-11 sm:text-[13px]"
      >
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy > 0}>
              {heroTrustStrip.map((label) => (
                <span key={`${copy}-${label}`} className="marquee-item gap-3">
                  <span>{label}</span>
                  <span className="text-brand" aria-hidden>
                    ✦
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
