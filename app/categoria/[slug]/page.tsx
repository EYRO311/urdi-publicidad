import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getCategoryBySlug, getGeneralVolumeTiers } from "@/lib/catalog";

import { SiteHeader } from "@/components/cotizador/site-header";
import { ProductCard } from "@/components/cotizador/product-card";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [category, generalTiers] = await Promise.all([getCategoryBySlug(slug), getGeneralVolumeTiers()]);

  if (!category) notFound();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 pt-9 pb-16">
        <div className="mb-2.5 flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="inline-flex items-center gap-1 font-bold text-accent-foreground">
            <ChevronLeft className="size-4" /> Categorías
          </Link>
          <span>/</span>
          <span>{category.name}</span>
        </div>
        <div className="mb-6">
          <div className="mb-2 text-[13px] font-bold tracking-[0.08em] text-primary uppercase">Paso 2</div>
          <h2 className="font-heading text-[2rem] font-extrabold">{category.name}</h2>
          {category.description && <p className="mt-1.5 text-muted-foreground">{category.description}</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {category.products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={category.name}
              generalTiers={generalTiers}
            />
          ))}
        </div>
      </main>
    </>
  );
}
