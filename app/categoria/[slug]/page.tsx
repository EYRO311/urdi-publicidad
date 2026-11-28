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
      <main className="mx-auto max-w-6xl px-4 pt-9 pb-16">
        <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Link
            href="/#categorias"
            className="inline-flex items-center gap-1 font-bold text-accent-foreground hover:underline"
          >
            <ChevronLeft className="size-4" /> Categorías
          </Link>
          <span>/</span>
          <span className="font-medium text-foreground">{category.name}</span>
        </div>

        <div className="mb-6 flex flex-col gap-4 rounded-[24px] bg-deep p-6 text-deep-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid size-13 shrink-0 place-items-center rounded-2xl bg-lime/15 text-lime">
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
            <span className="w-fit shrink-0 rounded-full bg-lime px-3 py-1 text-xs font-bold text-[#12291c]">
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
      <SiteFooter categories={categories} />
      <WhatsappFab />
    </>
  );
}
