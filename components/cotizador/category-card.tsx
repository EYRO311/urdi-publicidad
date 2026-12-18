import Link from "next/link";
import { ArrowRight, CalendarRange } from "lucide-react";
import { CategoryIcon } from "./category-icon";
import { money } from "@/lib/format";
import type { Category } from "@/lib/types";

export function CategoryCard({ category }: { category: Category }) {
  const min = category.products.length
    ? Math.min(...category.products.map((p) => p.base_price))
    : 0;
  const seasonalCount = category.products.filter((p) => Boolean(p.season?.trim())).length;

  return (
    <Link href={`/categoria/${category.slug}`} className="group block h-full">
      <article className="relative flex h-full flex-col gap-3.5 rounded-[24px] border border-border bg-card p-5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-brand hover:shadow-lg">
        <div className="flex items-start justify-between gap-2">
          <span className="grid size-13 place-items-center rounded-2xl bg-soft text-brand transition group-hover:bg-brand group-hover:text-brand-foreground">
            <CategoryIcon name={category.icon} className="size-6.5" />
          </span>

          <div className="flex flex-wrap justify-end gap-1.5">
            {category.badge && (
              <span className="rounded-full bg-lime px-2.5 py-1 text-[11px] font-extrabold text-[#0f2419]">
                {category.badge}
              </span>
            )}
            {seasonalCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-coral/30 bg-coral-soft px-2.5 py-1 text-[11px] font-bold text-coral-foreground">
                <CalendarRange className="size-3" />
                Temporada
              </span>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-xl font-bold text-foreground">{category.name}</h3>
          {category.description && (
            <p className="mt-1 text-sm text-muted-foreground">{category.description}</p>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-3 text-sm">
          <span className="text-muted-foreground">
            {min > 0 ? (
              <>
                desde <b className="font-heading text-base text-foreground">{money(min)}</b>
              </>
            ) : (
              <span>{category.products.length} productos</span>
            )}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-soft px-3 py-1 text-xs font-bold text-accent-foreground transition group-hover:bg-brand group-hover:text-brand-foreground">
            Cotizar <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
          </span>
        </div>
      </article>
    </Link>
  );
}
