"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, NotebookText } from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin/catalogo", label: "Catálogo", icon: LayoutGrid },
  { href: "/admin/cotizaciones", label: "Cotizaciones", icon: NotebookText },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1.5 text-sm font-bold" aria-label="Navegación del panel">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 transition active:scale-[0.98] ${
              active
                ? "border-brand bg-brand text-brand-foreground shadow-xs shadow-brand/25"
                : "border-transparent text-muted-foreground hover:border-cyan/45 hover:bg-cyan-soft/45 hover:text-foreground"
            }`}
          >
            <Icon className={`size-4 ${active ? "text-lime" : "text-cyan"}`} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
