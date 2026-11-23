import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getAdminProductsByCategorySlug } from "@/lib/catalog";
import { ProductList } from "./product-list";

export default async function AdminCategoryProductsPage({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  const { categoria } = await params;
  const result = await getAdminProductsByCategorySlug(categoria);

  if (!result) notFound();

  const { category, products } = result;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/admin/catalogo" className="inline-flex items-center gap-1 font-medium text-foreground">
          <ChevronLeft className="size-4" /> Catálogo
        </Link>
        <span>/</span>
        <span>{category.name}</span>
      </div>

      <h1 className="font-heading text-2xl font-semibold">{category.name}</h1>

      <ProductList categoryId={category.id} categorySlug={category.slug} products={products} />
    </div>
  );
}
