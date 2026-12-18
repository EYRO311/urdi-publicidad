import Link from "next/link";
import { ChevronLeft, Wand2 } from "lucide-react";
import { getCategories, getGeneralVolumeTiers } from "@/lib/catalog";
import { SiteHeader } from "@/components/cotizador/site-header";
import { SiteFooter } from "@/components/cotizador/site-footer";
import { WhatsappFab } from "@/components/cotizador/whatsapp-fab";
import { PersonalizerStudio } from "@/components/cotizador/personalizer-studio";

export default async function PersonalizarPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; producto?: string }>;
}) {
  const [{ categoria, producto }, categories, generalTiers] = await Promise.all([
    searchParams,
    getCategories(),
    getGeneralVolumeTiers(),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pt-8 pb-16">
        <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-accent-foreground transition hover:border-brand/50 hover:bg-soft"
          >
            <ChevronLeft className="size-3.5" /> Inicio
          </Link>
          <span>/</span>
          <span className="font-semibold text-foreground">Personalizador</span>
        </div>

        <section className="relative mb-6 overflow-hidden rounded-2xl bg-deep p-6 text-deep-foreground shadow-sm sm:p-7">
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-0.5 text-xs font-bold tracking-wide text-lime uppercase">
            <Wand2 className="size-3.5" /> Personalizador en vivo
          </span>
          <h1 className="font-heading text-2xl leading-tight font-extrabold sm:text-3xl">
            Diseña tu producto y cotiza al momento
          </h1>
          <p className="mt-1.5 max-w-[60ch] text-sm text-deep-foreground/85">
            Escribe tu texto o sube tu logo, elige tipografía, colores y cantidad. Al enviar tu
            cotización te mandamos el boceto digital profesional antes de producir.
          </p>
        </section>

        <PersonalizerStudio
          categories={categories}
          generalTiers={generalTiers}
          initialCategorySlug={categoria}
          initialProductSlug={producto}
        />
      </main>
      <SiteFooter />
      <WhatsappFab />
    </>
  );
}
