import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { ArrowRight, CalendarRange } from "lucide-react";
import { getCategories, getGeneralVolumeTiers } from "@/lib/catalog";
import { workShowcaseItems } from "@/lib/config";
import { getSeasonMeta } from "@/lib/seasons";
import { money } from "@/lib/format";
import { SiteHeader } from "@/components/cotizador/site-header";
import { SiteFooter } from "@/components/cotizador/site-footer";
import { WhatsappFab } from "@/components/cotizador/whatsapp-fab";
import { Hero } from "@/components/cotizador/hero";
import { CategoriesCarousel } from "@/components/cotizador/categories-carousel";
import { ValuePillars } from "@/components/cotizador/value-pillars";
import { HowItWorks } from "@/components/cotizador/how-it-works";
import { WorkShowcase } from "@/components/cotizador/work-showcase";
import { HomeCatalogShowcase } from "@/components/cotizador/home-catalog-showcase";
import { InstagramFollow } from "@/components/cotizador/instagram-follow";
import { FaqSection } from "@/components/cotizador/faq-section";
import { StoreMap } from "@/components/cotizador/store-map";
import { CategoryIcon } from "@/components/cotizador/category-icon";

export default async function HomePage() {
  const [categories, generalTiers] = await Promise.all([
    getCategories(),
    getGeneralVolumeTiers(),
  ]);

  const maxDiscountPct = generalTiers.reduce(
    (max, tier) => Math.max(max, tier.discount_pct),
    0
  );

  // Productos de temporada vigentes para destacarlos cuando existan en el catálogo.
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

  const videosDir = path.join(process.cwd(), "public", "videos");
  const availableVideos = workShowcaseItems
    .map((item) => item.videoFile)
    .filter((file) => fs.existsSync(path.join(videosDir, file)));

  return (
    <>
      <SiteHeader />
      <main>
        <div className="mx-auto max-w-6xl px-4">
          {/* 1. Hero de 3 bloques: Texto · 4 cuadros animados · Boceto digital */}
          <Hero categories={categories} maxDiscountPct={maxDiscountPct} />

          {/* 2. Categorías: carrusel deslizable con movimiento circular */}
          <CategoriesCarousel categories={categories} />

          {/* 3. Tres pilares: Bocetos en línea · Tienda física CDMX · Materiales de calidad (Epson / Mimaki) */}
          <ValuePillars />

          {/* 4. Cómo ordenar con nosotros (5 pasos ① ② ③ ④ ⑤) */}
          <HowItWorks />

          {/* 5. Collage vertical de 4 videos del taller (Bordado | Sellos | Stickers | Botón) */}
          <WorkShowcase categories={categories} availableVideos={availableVideos} />

          {/* 6. Más vendidos (cotizador interactivo + filtros de temporada y orden) */}
          <HomeCatalogShowcase categories={categories} generalTiers={generalTiers} />

          {/* 6B. Síguenos en Instagram (pedido explícito del cliente, 17 dic 2026) */}
          <InstagramFollow categories={categories} />

          {seasonalSpotlights.length > 0 && (
            <section className="pb-6">
              <div className="rounded-2xl border border-coral/25 bg-coral-soft/40 p-6 sm:p-7">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-coral px-3 py-0.5 text-xs font-bold tracking-wide text-white uppercase">
                      <CalendarRange className="size-3.5" /> Especial de temporada
                    </span>
                    <h2 className="font-heading text-2xl font-extrabold sm:text-[1.85rem]">
                      Disponibles por tiempo limitado
                    </h2>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {seasonalSpotlights
                    .slice(0, 6)
                    .map(({ product, categorySlug, categoryName, seasonMeta }) => (
                      <Link
                        key={product.id}
                        href={`/categoria/${categorySlug}?temporada=${encodeURIComponent(
                          product.season ?? ""
                        )}`}
                        className="group flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 shadow-2xs transition hover:-translate-y-0.5 hover:border-coral/50 hover:shadow-md"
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
                        <h3 className="font-heading text-base font-bold text-foreground">
                          {product.name}
                        </h3>
                        <div className="mt-auto flex items-center justify-between pt-1 text-sm">
                          <span className="font-bold text-brand">
                            {money(product.base_price)} / {product.unit}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-soft px-2.5 py-0.5 text-xs font-bold text-accent-foreground transition group-hover:bg-coral group-hover:text-white">
                            Cotizar <ArrowRight className="size-3.5" />
                          </span>
                        </div>
                      </Link>
                    ))}
                </div>
              </div>
            </section>
          )}

          {/* 7. Preguntas frecuentes */}
          <FaqSection />

          {/* 8. Ubicación / Maps (Isabel la Católica #454, Local 3, CDMX) hasta abajo */}
          <StoreMap />
        </div>
      </main>
      {/* 8. Footer: Logo Urdi (+20 años) · Productos (2 columnas) · Contacto (E-mail y Tel) */}
      <SiteFooter />
      <WhatsappFab />
    </>
  );
}
