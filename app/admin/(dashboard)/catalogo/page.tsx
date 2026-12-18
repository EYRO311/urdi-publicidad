import { CalendarRange, Layers, Package } from "lucide-react";
import { getAdminCategories } from "@/lib/catalog";
import { NewCategoryButton } from "./new-category-button";
import { CategoryList } from "./category-list";

export default async function AdminCatalogoPage() {
  const categories = await getAdminCategories();

  const activeCategories = categories.filter((c) => c.active).length;
  const totalProducts = categories.reduce((sum, c) => sum + c.product_count, 0);
  const seasonalProducts = categories.reduce((sum, c) => sum + c.seasonal_count, 0);

  return (
    <div className="flex flex-col gap-6">
      {/* Encabezado principal en --deep + --lime alineado con la estética Urdi */}
      <section className="rounded-[24px] bg-deep p-6 text-deep-foreground shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-lime uppercase">
              Administración de catálogo
            </span>
            <h1 className="font-heading text-3xl leading-tight font-extrabold sm:text-[2.2rem]">
              Categorías y productos
            </h1>
            <p className="mt-1.5 max-w-[56ch] text-sm text-deep-foreground/80">
              Ordena las categorías en pantalla, activa o pausa secciones y configura productos de
              temporada con vigencia automática.
            </p>
          </div>
          <NewCategoryButton />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-white/15 pt-5 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-2xl bg-white/8 px-4 py-3">
            <span className="grid size-9 place-items-center rounded-xl bg-lime/15 text-lime">
              <Layers className="size-4" />
            </span>
            <div>
              <div className="font-heading text-xl leading-none font-extrabold">
                {activeCategories}
                <span className="text-sm font-medium text-deep-foreground/65">
                  /{categories.length}
                </span>
              </div>
              <div className="mt-0.5 text-xs text-deep-foreground/75">Categorías activas</div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-white/8 px-4 py-3">
            <span className="grid size-9 place-items-center rounded-xl bg-cyan/20 text-cyan">
              <Package className="size-4" />
            </span>
            <div>
              <div className="font-heading text-xl leading-none font-extrabold">
                {totalProducts}
              </div>
              <div className="mt-0.5 text-xs text-deep-foreground/75">Productos registrados</div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-white/8 px-4 py-3">
            <span className="grid size-9 place-items-center rounded-xl bg-coral/25 text-coral">
              <CalendarRange className="size-4" />
            </span>
            <div>
              <div className="font-heading text-xl leading-none font-extrabold">
                {seasonalProducts}
              </div>
              <div className="mt-0.5 text-xs text-deep-foreground/75">De temporada</div>
            </div>
          </div>
        </div>
      </section>

      <CategoryList initialCategories={categories} />
    </div>
  );
}
