import Link from "next/link";
import { CartDrawer } from "./cart-drawer";
import { siteConfig } from "@/lib/config";

export function SiteHeader() {
  return (
    <>
      <div className="marquee bg-deep py-2 text-[13px] text-deep-foreground">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <span key={copy} className="marquee-item" aria-hidden={copy === 1}>
              {siteConfig.promoText.split("gratis").map((part, i, arr) =>
                i < arr.length - 1 ? (
                  <span key={i}>
                    {part}
                    <b className="text-lime">gratis</b>
                  </span>
                ) : (
                  <span key={i}>{part}</span>
                )
              )}
            </span>
          ))}
        </div>
      </div>
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-[66px] max-w-6xl items-center justify-between gap-4 px-4">
          <Link href="/" className="flex items-center gap-2.5 font-heading text-[23px] font-extrabold">
            <span className="inline-block size-7 -rotate-8 rounded-[9px] bg-primary shadow-[4px_4px_0_var(--lime)]" />
            {siteConfig.name}
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-muted-foreground md:flex">
            <Link href="/#categorias" className="transition hover:text-foreground">
              Categorías
            </Link>
            <Link href="/#catalogo" className="transition hover:text-foreground">
              Productos
            </Link>
            <Link href="/#ventajas" className="transition hover:text-foreground">
              Mayoreo
            </Link>
            <Link href="/#como" className="transition hover:text-foreground">
              Cómo funciona
            </Link>
            <Link href="/#faq" className="transition hover:text-foreground">
              Preguntas
            </Link>
          </nav>
          <CartDrawer />
        </div>
      </header>
    </>
  );
}
