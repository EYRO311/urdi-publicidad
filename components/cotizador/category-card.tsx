import Link from "next/link";
import { CategoryIcon } from "./category-icon";
import { money } from "@/lib/format";
import type { Category } from "@/lib/types";

export function CategoryCard({ category }: { category: Category }) {
  const min = category.products.length
    ? Math.min(...category.products.map((p) => p.base_price))
    : 0;

  return (
    <Link
      href={`/categoria/${category.slug}`}
      className="group relative flex flex-col gap-3.5 rounded-[22px] border border-border bg-card p-5 text-left transition hover:-translate-y-0.5 hover:border-primary hover:shadow-lg"
    >
      {category.badge && (
        <span className="absolute top-4 right-4 rounded-full bg-lime px-2.5 py-1 text-[11px] font-bold text-[#12291c]">
          {category.badge}
        </span>
      )}
      <span className="grid size-14 place-items-center rounded-2xl bg-primary/15">
        <CategoryIcon name={category.icon} className="size-7 text-primary" />
      </span>
      <div>
        <h3 className="text-xl font-bold">{category.name}</h3>
        {category.description && (
          <p className="text-sm text-muted-foreground">{category.description}</p>
        )}
      </div>
      <div className="mt-auto flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          desde <b className="text-base text-foreground">{money(min)}</b>
        </span>
        <span className="font-bold text-primary">Cotizar →</span>
      </div>
    </Link>
  );
}
