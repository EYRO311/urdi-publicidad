import { getCategories } from "@/lib/catalog";
import { SiteHeader } from "@/components/cotizador/site-header";
import { SiteFooter } from "@/components/cotizador/site-footer";
import { WhatsappFab } from "@/components/cotizador/whatsapp-fab";
import { Hero } from "@/components/cotizador/hero";
import { BenefitsMarquee } from "@/components/cotizador/benefits-marquee";
import { CategoryCard } from "@/components/cotizador/category-card";
import { HowItWorks } from "@/components/cotizador/how-it-works";
import { Faq } from "@/components/cotizador/faq";

export default async function HomePage() {
  const categories = await getCategories();

  return (
    <>
      <SiteHeader />
      <main>
        <div className="mx-auto max-w-5xl px-4">
          <Hero />
        </div>
        <BenefitsMarquee />
        <div className="mx-auto max-w-5xl px-4">
          <section id="categorias" className="py-12">
            <div className="mb-6">
              <div className="mb-2 text-[13px] font-bold tracking-[0.08em] text-primary uppercase">Paso 1</div>
              <h2 className="font-heading text-[2rem] font-extrabold">¿Qué quieres cotizar?</h2>
              <p className="mt-1.5 max-w-[52ch] text-muted-foreground">
                Elige una categoría para ver opciones, tamaños y precios.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          </section>

          <HowItWorks />
          <Faq />
        </div>
      </main>
      <SiteFooter categories={categories} />
      <WhatsappFab />
    </>
  );
}
