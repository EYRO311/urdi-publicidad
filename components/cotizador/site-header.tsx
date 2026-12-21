import Image from "next/image";
import Link from "next/link";
import { Wand2 } from "lucide-react";
import { CartDrawer } from "./cart-drawer";
import { SiteHeaderNav } from "./site-header-nav";
import { BannerWaveBottom } from "./wave-divider";
import { siteConfig } from "@/lib/config";

export function SiteHeader() {
  return (
    <>
      <div className="relative z-30">
        <div className="marquee bg-[#008400] pt-2 pb-2 text-[13px] font-medium tracking-wide text-white">
          <div className="marquee-track">
            {[0, 1, 2, 3].map((copy) => (
              <span key={copy} className="marquee-item" aria-hidden={copy > 0}>
                {siteConfig.promoText
                  .split("30% Descuento en Diseño en tu Primer Compra")
                  .map((part, i, arr) =>
                    i < arr.length - 1 ? (
                      <span key={i}>
                        {part}
                        <b className="font-extrabold text-[#b9ffb9]">
                          30% Descuento en Diseño en tu Primer Compra
                        </b>
                      </span>
                    ) : (
                      <span key={i}>{part}</span>
                    )
                  )}
                <span className="ml-8 text-[#b9ffb9]" aria-hidden>
                  ✦
                </span>
              </span>
            ))}
          </div>
        </div>
        <BannerWaveBottom fill="#008400" height={10} className="-mt-px bg-white" />
      </div>

      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md">
        <div className="mx-auto grid h-[74px] max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4">
          {/* Izquierda: navegación izquierda en escritorio / botón rápido Personalizar en móvil */}
          <div className="flex items-center justify-start">
            <SiteHeaderNav side="left" />
            <Link
              href="/personalizar"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00dd00] px-3.5 py-2 text-sm font-extrabold text-[#081c08] shadow-xs transition hover:bg-[#00c200] lg:hidden"
            >
              <Wand2 className="size-4" />
              <span>Personalizar</span>
            </Link>
          </div>

          {/* Centro: Logo Urdi Publicidad centrado */}
          <Link
            href="/"
            className="flex shrink-0 items-center justify-center rounded-xl px-2 py-1 transition hover:opacity-90"
            aria-label={`${siteConfig.name} Publicidad — Inicio`}
          >
            <Image
              src="/logo-urdi.png"
              alt={`${siteConfig.name} Publicidad`}
              width={178}
              height={100}
              priority
              className="h-16 w-auto object-contain"
            />
          </Link>

          {/* Derecha: navegación derecha + botón Mi cotización */}
          <div className="flex items-center justify-end gap-2">
            <SiteHeaderNav side="right" />
            <CartDrawer />
          </div>
        </div>

        {/* Línea verde eléctrico ondulada debajo del encabezado blanco */}
        <BannerWaveBottom
          fill="var(--background)"
          stroke="#00dd00"
          strokeWidth={2.6}
          height={12}
          flip
          className="absolute right-0 -bottom-[11px] left-0"
        />
      </header>
    </>
  );
}
