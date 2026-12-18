import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getCategories, getGeneralVolumeTiers } from "@/lib/catalog";
import { SiteHeader } from "@/components/cotizador/site-header";
import { SiteFooter } from "@/components/cotizador/site-footer";
import { WhatsappFab } from "@/components/cotizador/whatsapp-fab";
import { CategoryIcon } from "@/components/cotizador/category-icon";
import { CategoryCatalog } from "@/components/cotizador/category-catalog";

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ temporada?: string }>;
}) {
  const [{ slug }, { temporada }, categories, generalTiers] = await Promise.all([
    params,
    searchParams,
    getCategories(),
    getGeneralVolumeTiers(),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pt-8 pb-16">
        <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Link
            href="/#categorias"
            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-bold text-accent-foreground transition hover:border-brand hover:bg-soft"
          >
            <ChevronLeft className="size-3.5" /> Categorías
          </Link>
          <span>/</span>
          <span className="font-semibold text-foreground">{category.name}</span>
        </div>

        {/* Navegación rápida entre categorías (estilo Printymex / Kadsticky) */}
        <nav
          aria-label="Cambiar de categoría"
          className="mb-5 flex snap-x snap-proximity items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {categories.map((cat) => {
            const isCurrent = cat.slug === category.slug;
            return (
              <Link
                key={cat.id}
                href={`/categoria/${cat.slug}`}
                aria-current={isCurrent ? "page" : undefined}
                className={`inline-flex shrink-0 snap-start items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition ${isCurrent
                  ? "border-brand bg-brand text-brand-foreground shadow-xs"
                  : "border-border bg-card text-muted-foreground hover:border-cyan/60 hover:bg-cyan-soft/45 hover:text-foreground"
                  }`}
              >
                <CategoryIcon
                  name={cat.icon}
                  className={`size-3.5 ${isCurrent ? "text-lime" : "text-cyan"}`}
                />
                {cat.name}
              </Link>
            );
          })}
        </nav>

        <div className="mb-6 flex flex-col gap-4 rounded-[26px] bg-deep p-6 text-deep-foreground shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid size-13 shrink-0 place-items-center rounded-2xl bg-cyan/20 text-cyan">
              <CategoryIcon name={category.icon} className="size-6" />
            </span>
            <div>
              <div className="mb-1 text-[12px] font-bold tracking-[0.08em] text-lime uppercase">
                Paso 2 · Elige tus productos
              </div>
              <h1 className="font-heading text-[1.9rem] leading-tight font-extrabold sm:text-[2.2rem]">
                {category.name}
              </h1>
              {category.description && (
                <p className="mt-1 max-w-[54ch] text-sm text-deep-foreground/80">
                  {category.description}
                </p>
              )}
            </div>
          </div>

          {category.badge && (
            <span className="w-fit shrink-0 rounded-full bg-lime px-3.5 py-1 text-xs font-extrabold text-[#0f2419]">
              {category.badge}
            </span>
          )}
        </div>

        <CategoryCatalog
          category={category}
          generalTiers={generalTiers}
          initialSeason={temporada}
        />
      </main>
      <SiteFooter />
      <WhatsappFab />
    </>
  );
}
