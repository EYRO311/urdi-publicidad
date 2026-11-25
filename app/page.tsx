import Link from "next/link";
import { ArrowRight, CalendarRange, MessageCircle } from "lucide-react";
import { getCategories, getGeneralVolumeTiers } from "@/lib/catalog";
import { getSeasonMeta } from "@/lib/seasons";
import { money } from "@/lib/format";
import { contact, siteConfig } from "@/lib/config";
import { SiteHeader } from "@/components/cotizador/site-header";
import { SiteFooter } from "@/components/cotizador/site-footer";
import { WhatsappFab } from "@/components/cotizador/whatsapp-fab";
import { Hero } from "@/components/cotizador/hero";
import { BenefitsMarquee } from "@/components/cotizador/benefits-marquee";
import { CategoryCard } from "@/components/cotizador/category-card";
import { CategoryIcon } from "@/components/cotizador/category-icon";
import { HomeCatalogShowcase } from "@/components/cotizador/home-catalog-showcase";
import { WhyUrdi } from "@/components/cotizador/why-urdi";
import { HowItWorks } from "@/components/cotizador/how-it-works";
import { Faq } from "@/components/cotizador/faq";

export default async function HomePage() {
  const [categories, generalTiers] = await Promise.all([
    getCategories(),
    getGeneralVolumeTiers(),
  ]);

  const maxDiscountPct = generalTiers.reduce(
    (max, tier) => Math.max(max, tier.discount_pct),
    0
  );

  // Productos de temporada vigentes para destacarlos en portada cuando existan.
  const seasonalSpotlights = categories.flatMap((category) =>
    category.products
      .filter((p) => Boolean(p.season?.trim()))
      .map((product) => ({
        product,
        categorySlug: category.slug,
        categoryName: category.name,
        seasonMeta: getSeasonMeta(product.season),
      }))
  );

  const waHref = `https://wa.me/52${contact.whatsapp}?text=${encodeURIComponent(
    `Hola ${siteConfig.name}, tengo una duda sobre un pedido personalizado.`
  )}`;

  return (
    <>
      <SiteHeader />
      <main>
        <div className="mx-auto max-w-6xl px-4">
          <Hero categories={categories} maxDiscountPct={maxDiscountPct} />
        </div>

        <BenefitsMarquee />

        <div className="mx-auto max-w-6xl px-4">
          {/* Escaparate interactivo de productos directo en portada (Kadsticky + Printymex) */}
          <HomeCatalogShowcase categories={categories} generalTiers={generalTiers} />

          {/* Bloque especial de temporada cuando existan productos vigentes */}
          {seasonalSpotlights.length > 0 && (
            <section className="py-6">
              <div className="rounded-[26px] border border-primary/25 bg-soft/65 p-6 sm:p-7">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-deep px-3 py-1 text-xs font-bold tracking-wide text-lime uppercase">
                      <CalendarRange className="size-3.5" /> Especial de temporada
                    </span>
                    <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">
                      Disponibles por tiempo limitado
                    </h2>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {seasonalSpotlights
                    .slice(0, 6)
                    .map(({ product, categorySlug, categoryName, seasonMeta }) => (
                      <Link
                        key={product.id}
                        href={`/categoria/${categorySlug}?temporada=${encodeURIComponent(
                          product.season ?? ""
                        )}`}
                        className="group flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
                      >
                        <div className="flex items-center justify-between gap-2">
                          {seasonMeta && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${seasonMeta.pillClass}`}
                            >
                              <CategoryIcon name={seasonMeta.icon} className="size-3" />
                              {seasonMeta.shortLabel}
                            </span>
                          )}
                          <span className="text-xs font-medium text-muted-foreground">
                            {categoryName}
                          </span>
                        </div>
                        <h3 className="font-heading text-lg font-bold text-foreground">
                          {product.name}
                        </h3>
                        <div className="mt-auto flex items-center justify-between pt-1 text-sm">
                          <span className="font-bold text-primary">
                            {money(product.base_price)} / {product.unit}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-accent-foreground group-hover:text-primary">
                            Cotizar <ArrowRight className="size-3.5" />
                          </span>
                        </div>
                      </Link>
                    ))}
                </div>
              </div>
            </section>
          )}

          {/* Colecciones / Categorías completas */}
          <section id="categorias" className="py-12">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="mb-1.5 text-[13px] font-bold tracking-[0.08em] text-primary uppercase">
                  Explora por línea
                </div>
                <h2 className="font-heading text-[1.9rem] leading-tight font-extrabold sm:text-[2.2rem]">
                  Todas las categorías
                </h2>
                <p className="mt-1.5 max-w-[52ch] text-sm text-muted-foreground sm:text-base">
                  Entra a cualquier categoría para ver todos sus modelos, opciones y precios.
                </p>
              </div>
              <span className="rounded-full bg-soft px-3 py-1 text-xs font-bold text-accent-foreground">
                {categories.length} categorías disponibles
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          </section>

          {/* Ventajas + Escalas reales de mayoreo */}
          <WhyUrdi generalTiers={generalTiers} />

          {/* Cómo funciona (4 pasos) */}
          <HowItWorks />

          {/* Preguntas frecuentes */}
          <Faq />

          {/* Cierre directo con asesoría por WhatsApp */}
          <section className="pt-4 pb-2">
            <div className="flex flex-col items-start justify-between gap-5 rounded-[26px] border border-border bg-card p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <span className="mb-2 inline-flex rounded-full bg-soft px-3 py-1 text-xs font-bold text-accent-foreground">
                  Atención directa · {contact.schedule}
                </span>
                <h2 className="font-heading text-2xl font-extrabold sm:text-[1.75rem]">
                  ¿Tienes tu logo listo o dudas con tu pedido?
                </h2>
                <p className="mt-1 max-w-[50ch] text-sm text-muted-foreground">
                  Escríbenos por WhatsApp y te ayudamos a elegir material, tamaño y cantidad ideal.
                </p>
              </div>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-[#25d366] px-5 py-3.5 text-sm font-bold text-[#0b2a17] shadow-md transition hover:brightness-95"
              >
                <MessageCircle className="size-4.5" />
                Escribir por WhatsApp
              </a>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter categories={categories} />
      <WhatsappFab />
    </>
  );
}
