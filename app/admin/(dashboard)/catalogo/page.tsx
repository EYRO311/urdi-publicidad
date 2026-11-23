import Link from "next/link";
import { getAdminCategories } from "@/lib/catalog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { NewCategoryButton } from "./new-category-button";

export default async function AdminCatalogoPage() {
  const categories = await getAdminCategories();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold">Catálogo</h1>
          <p className="text-sm text-muted-foreground">
            Elige una categoría para editar sus productos, activarlos/desactivarlos y cambiar imágenes.
          </p>
        </div>
        <NewCategoryButton />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {categories.map((category) => (
          <Link key={category.id} href={`/admin/catalogo/${category.slug}`}>
            <Card className="transition-colors hover:ring-primary/40">
              <CardContent className="flex items-center justify-between py-1">
                <div className="flex flex-col">
                  <span className="font-medium">{category.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {category.product_count} producto{category.product_count === 1 ? "" : "s"}
                  </span>
                </div>
                {!category.active && <Badge variant="secondary">Inactiva</Badge>}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
