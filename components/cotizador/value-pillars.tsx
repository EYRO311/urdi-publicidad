import { ArrowUpRight } from "lucide-react";
import { contact, valuePillars } from "@/lib/config";
import { CategoryIcon } from "./category-icon";

export function ValuePillars() {
  const advisoryWaHref = `https://wa.me/52${contact.whatsapp}?text=${encodeURIComponent(
    "Hola Urdi, quiero asesoría para elegir las mejores técnicas y materiales para mi proyecto."
  )}`;

  return (
    <section
      aria-label="Ventajas de Urdi Publicidad"
      className="py-12 sm:py-16"
    >
      <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {valuePillars.map((pillar) => {
          const isStore = pillar.id === "tienda";
          const isAdvisory = pillar.id === "asesoria";
          const hasBullets = pillar.bullets.length > 0;

          return (
            <div
              key={pillar.id}
              className="group flex flex-col items-center text-center"
            >
              {/* Ícono lineal limpio en verde Lime flotando sobre blanco */}
              <div className="mb-4 flex size-14 items-center justify-center text-[#00b800] transition duration-200 group-hover:-translate-y-1 group-hover:text-[#00dd00]">
                <CategoryIcon name={pillar.icon} className="size-11" strokeWidth={1.75} />
              </div>

              <h3 className="font-heading text-lg font-extrabold tracking-tight text-foreground">
                {pillar.title}
              </h3>

              <p className="mt-2 max-w-[28ch] text-sm leading-relaxed text-muted-foreground">
                {pillar.description}
              </p>

              {hasBullets && (
                <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                  {pillar.bullets.map((bullet) => (
                    <span
                      key={bullet}
                      className="rounded-full border border-[#00c800]/30 bg-soft px-2.5 py-0.5 text-[11px] font-bold text-[#007500]"
                    >
                      {bullet}
                    </span>
                  ))}
                </div>
              )}

              {isStore && (
                <a
                  href={contact.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#008400] transition hover:text-[#00b800] hover:underline"
                >
                  Ver en Google Maps <ArrowUpRight className="size-3.5" />
                </a>
              )}

              {isAdvisory && (
                <a
                  href={advisoryWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#008400] transition hover:text-[#00b800] hover:underline"
                >
                  Pedir asesoría <ArrowUpRight className="size-3.5" />
                </a>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
