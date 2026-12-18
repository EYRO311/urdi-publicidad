import { ArrowRight, MessageCircle, Percent } from "lucide-react";
import { contact, siteConfig, trustHighlights } from "@/lib/config";
import { CategoryIcon } from "./category-icon";
import type { VolumeTier } from "@/lib/types";

const HIGHLIGHT_ICON_STYLES = [
  "bg-lime/20 text-lime",
  "bg-coral/25 text-coral",
  "bg-cyan/20 text-cyan",
  "bg-brand/25 text-lime",
] as const;

export function WhyUrdi({ generalTiers }: { generalTiers: VolumeTier[] }) {
  const sortedTiers = [...generalTiers].sort((a, b) => a.min_qty - b.min_qty);
  const waHref = `https://wa.me/52${contact.whatsapp}?text=${encodeURIComponent(
    `Hola ${siteConfig.name}, quiero cotizar un pedido por volumen.`
  )}`;

  return (
    <section id="ventajas" className="py-12">
      <div className="overflow-hidden rounded-[28px] bg-deep p-6 text-deep-foreground shadow-sm sm:p-9">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-lime uppercase">
              ¿Por qué cotizar en {siteConfig.name}?
            </span>
            <h2 className="font-heading text-2xl leading-tight font-extrabold sm:text-[2.1rem]">
              Calidad de taller, precio transparente y acompañamiento real
            </h2>
            <p className="mt-2.5 max-w-[52ch] text-sm leading-relaxed text-deep-foreground/80 sm:text-base">
              Arma tu cotización en segundos sin esperar respuesta para conocer el precio, y recibe
              asesoría directa por WhatsApp antes de producir una sola pieza.
            </p>

            {/* Escalas reales de descuento por volumen desde Supabase */}
            {sortedTiers.length > 0 && (
              <div className="mt-6 rounded-2xl border border-cyan/25 bg-white/7 p-4 sm:p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wide text-lime uppercase">
                  <Percent className="size-4 text-cyan" />
                  Descuentos automáticos por volumen
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  <div className="rounded-xl bg-white/8 px-3.5 py-3">
                    <div className="text-xs text-deep-foreground/70">
                      1 – {sortedTiers[0].min_qty - 1} pzas
                    </div>
                    <div className="mt-0.5 font-heading text-lg font-extrabold text-deep-foreground">
                      Precio base
                    </div>
                  </div>
                  {sortedTiers.map((tier, idx) => {
                    const nextTier = sortedTiers[idx + 1];
                    const rangeLabel = nextTier
                      ? `${tier.min_qty} – ${nextTier.min_qty - 1} pzas`
                      : `${tier.min_qty}+ pzas`;
                    return (
                      <div
                        key={tier.id}
                        className="rounded-xl border border-lime/35 bg-lime/12 px-3.5 py-3"
                      >
                        <div className="text-xs text-deep-foreground/80">{rangeLabel}</div>
                        <div className="mt-0.5 font-heading text-lg font-extrabold text-lime">
                          -{tier.discount_pct}%
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-deep-foreground/70">
                  El descuento se calcula automáticamente al ajustar la cantidad en cada producto.
                </p>
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {trustHighlights.map((item, idx) => (
              <div
                key={item.title}
                className="flex flex-col gap-2.5 rounded-2xl border border-white/12 bg-white/7 p-4.5 transition hover:border-cyan/40 hover:bg-white/10"
              >
                <span
                  className={`grid size-10 place-items-center rounded-xl ${HIGHLIGHT_ICON_STYLES[idx % HIGHLIGHT_ICON_STYLES.length]
                    }`}
                >
                  <CategoryIcon name={item.icon} className="size-5" />
                </span>
                <h3 className="font-heading text-base font-bold text-deep-foreground">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-deep-foreground/75">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
          <p className="text-sm font-medium text-deep-foreground/85">
            ¿Necesitas un tiraje especial o varios diseños en un mismo pedido?
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#catalogo"
              className="group inline-flex items-center gap-1.5 rounded-2xl bg-lime px-5 py-3 text-sm font-extrabold text-[#0f2419] shadow-sm transition hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0"
            >
              Armar cotización
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-cyan/45 bg-white/10 px-5 py-3 text-sm font-bold text-deep-foreground transition hover:-translate-y-0.5 hover:border-cyan hover:bg-white/15 active:translate-y-0"
            >
              <MessageCircle className="size-4 text-[#25d366]" />
              Consultar por WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
