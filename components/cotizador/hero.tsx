import Link from "next/link";
import { ArrowRight, CheckCircle2, MessageCircle } from "lucide-react";
import { contact, siteConfig } from "@/lib/config";
import { money } from "@/lib/format";
import { CategoryIcon } from "./category-icon";
import type { Category } from "@/lib/types";

const SHOWCASE_STYLES = [
  "bg-deep text-deep-foreground border-deep",
  "bg-primary text-primary-foreground border-primary",
  "bg-lime text-[#12291c] border-lime",
  "bg-card text-foreground border-border",
] as const;

export function Hero({
  categories,
  maxDiscountPct,
}: {
  categories: Category[];
  maxDiscountPct: number;
}) {
  const featured = categories.slice(0, 4);
  const waHref = `https://wa.me/52${contact.whatsapp}?text=${encodeURIComponent(
    `Hola ${siteConfig.name}, quiero asesoría para cotizar productos personalizados.`
  )}`;

  return (
    <section className="grid gap-8 pt-8 pb-10 sm:pt-12 sm:pb-14 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:gap-10">
      <div className="flex flex-col items-start">
        <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-soft px-3.5 py-1.5 text-[13px] font-semibold text-accent-foreground">
          <span className="size-2 rounded-full bg-primary" />
          Personalizados para negocios, escuelas y eventos · CDMX
        </span>

        <h1 className="font-heading text-[2.45rem] leading-[0.98] font-extrabold tracking-tight sm:text-[3.4rem] lg:text-[3.9rem]">
          Tu marca en cada detalle.{" "}
          <span className="relative inline-block text-primary">
            Cotiza
            <span
              aria-hidden
              className="absolute right-0 bottom-1 left-0 -z-10 h-2.5 rounded-sm bg-lime/80"
            />
          </span>{" "}
          al instante.
        </h1>

        <p className="mt-4.5 max-w-[48ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          {siteConfig.description}
        </p>

        {/* CTAs principales (inspirados en Kadsticky + Printymex) */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href="#catalogo"
            className="inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-base font-bold text-primary-foreground shadow-lg shadow-primary/30 transition hover:-translate-y-0.5 hover:bg-primary/95"
          >
            Cotizar ahora <ArrowRight className="size-4.5" />
          </a>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-5 py-3.5 text-sm font-bold text-foreground transition hover:border-primary/60 hover:bg-soft/60"
          >
            <MessageCircle className="size-4.5 text-[#25d366]" />
            Hablar por WhatsApp
          </a>
        </div>

        {/* Señales de confianza inmediatas bajo los CTA */}
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-muted-foreground sm:text-[13px]">
          <li className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="size-4 text-primary" />
            Prueba digital gratis
          </li>
          {maxDiscountPct > 0 && (
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-primary" />
              Hasta {maxDiscountPct}% en mayoreo
            </li>
          )}
          <li className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="size-4 text-primary" />
            Sin registro obligatorio
          </li>
        </ul>
      </div>

      {/* Mosaico interactivo conectado a categorías reales (visible en móvil y escritorio) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {featured.map((category, idx) => {
          const minPrice = category.products.length
            ? Math.min(...category.products.map((p) => p.base_price))
            : 0;
          const styleClass = SHOWCASE_STYLES[idx % SHOWCASE_STYLES.length];
          const isLime = idx === 2;
          const isCard = idx === 3;

          return (
            <Link
              key={category.id}
              href={`/categoria/${category.slug}`}
              className={`group relative flex min-h-[146px] flex-col justify-between overflow-hidden rounded-[24px] border p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-xl sm:min-h-[168px] sm:p-5 ${styleClass} ${
                idx === 1 || idx === 3 ? "sm:translate-y-3" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`grid size-11 place-items-center rounded-2xl ${
                    isLime
                      ? "bg-[#12291c]/12 text-[#12291c]"
                      : isCard
                        ? "bg-soft text-primary"
                        : "bg-white/15 text-current"
                  }`}
                >
                  <CategoryIcon name={category.icon} className="size-5.5" />
                </span>

                {category.badge && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      isLime
                        ? "bg-[#12291c] text-lime"
                        : "bg-lime text-[#12291c]"
                    }`}
                  >
                    {category.badge}
                  </span>
                )}
              </div>

              <div className="mt-4">
                <div className="font-heading text-lg leading-tight font-extrabold sm:text-xl">
                  {category.name}
                </div>
                <div
                  className={`mt-1 flex items-center justify-between text-xs font-medium ${
                    isCard ? "text-muted-foreground" : "opacity-85"
                  }`}
                >
                  <span>
                    {minPrice > 0 ? `desde ${money(minPrice)}` : `${category.products.length} opc.`}
                  </span>
                  <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
