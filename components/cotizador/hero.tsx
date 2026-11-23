import { siteConfig } from "@/lib/config";

const TILES = [
  { label: "Sellos", sub: "desde $180", className: "inset-0 right-[42%] bottom-[44%] left-0 -rotate-4 bg-[#1f8a4c]" },
  { label: "Pulseras", sub: "desde $12 c/u", className: "inset-[8%] right-0 bottom-[52%] left-[54%] rotate-3 bg-[#0f5c3a]" },
  { label: "Bordados", sub: "desde $60", className: "inset-x-[6%] top-[56%] right-[46%] bottom-0 rotate-2 bg-[#c7f07a] text-[#12291c]" },
  { label: "Reconocimientos", sub: "desde $25", className: "top-[50%] right-[2%] bottom-[4%] left-[58%] -rotate-6 bg-[#2a9d8f]" },
];

export function Hero() {
  return (
    <section className="grid gap-8 py-10 sm:py-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
      <div>
        <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-soft px-3 py-1.5 text-[13px] font-semibold text-accent-foreground">
          <span className="size-1.75 rounded-full bg-primary" />
          Personalizados para negocios, escuelas y eventos
        </span>
        <h1 className="text-[2.6rem] leading-[0.98] font-extrabold sm:text-[3.6rem] lg:text-[4.1rem]">
          Tu marca en todo. <span className="text-primary">Cotiza</span> en minutos.
        </h1>
        <p className="mt-4.5 max-w-[46ch] text-lg text-muted-foreground">{siteConfig.description}</p>
        <div className="mt-6.5 flex flex-wrap items-center gap-4.5">
          <a
            href="#categorias"
            className="inline-flex items-center gap-2.5 rounded-2xl bg-primary px-6.5 py-4 text-[17px] font-bold text-primary-foreground shadow-lg shadow-primary/35"
          >
            Cotizar ahora →
          </a>
          <a href="#como" className="border-b-2 border-lime font-bold text-accent-foreground">
            Ver cómo funciona
          </a>
        </div>
      </div>
      <div className="relative hidden h-[260px] sm:block lg:h-[340px]" aria-hidden>
        {TILES.map((t) => (
          <div
            key={t.label}
            className={`absolute flex flex-col justify-end rounded-3xl p-4.5 font-heading text-xl font-extrabold text-white shadow-xl ${t.className}`}
          >
            {t.label}
            <small className="font-sans text-xs font-medium opacity-85">{t.sub}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
