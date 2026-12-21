import { contact, siteConfig } from "@/lib/config";
import { productImageUrl } from "@/lib/storage";
import type { Category } from "@/lib/types";

// lucide-react no incluye logos de marca; ícono de Instagram dibujado a mano.
function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.3" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.3" cy="6.7" r="1.15" fill="currentColor" />
    </svg>
  );
}

export function InstagramFollow({ categories }: { categories: Category[] }) {
  const photos = categories
    .flatMap((category) => category.products)
    .filter((product) => Boolean(product.image_path))
    .slice(0, 4)
    .map((product) => ({
      id: product.id,
      name: product.name,
      url: productImageUrl(product.image_path),
    }));

  if (photos.length === 0) return null;

  return (
    <section className="py-10 sm:py-12">
      <div className="overflow-hidden rounded-[28px] bg-deep p-2.5 text-center text-deep-foreground shadow-sm sm:p-3.5">
        <div className="rounded-[22px] border-2 border-white/80 p-5 sm:p-7">
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-0.5 text-[11px] font-bold tracking-wide text-lime uppercase">
            Conectémonos en las redes sociales
          </span>
          <h2 className="font-heading text-2xl leading-tight font-extrabold sm:text-[1.9rem]">
            Sigue a {siteConfig.name} Publicidad en Instagram
          </h2>
          <p className="mx-auto mt-2 max-w-[48ch] text-sm leading-relaxed text-deep-foreground/80">
            Proyectos, procesos y pruebas de que estamos entre los mejores en lo que hacemos.
          </p>

          <div className="mt-5 inline-flex items-center gap-3 rounded-full border-2 border-white/80 px-4 py-2 sm:px-5">
            <span className="grid size-11 place-items-center rounded-full bg-lime text-[#0a260c] shadow-xs">
              <InstagramGlyph className="size-5" />
            </span>
            <div className="text-left">
              <p className="font-heading text-sm font-extrabold">{siteConfig.name} Publicidad</p>
              <p className="text-xs font-semibold text-deep-foreground/70">
                @{contact.instagramHandle}
              </p>
            </div>
            <a
              href={`https://instagram.com/${contact.instagramHandle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] px-5 py-2 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0"
            >
              Seguir
            </a>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="aspect-square overflow-hidden rounded-2xl border border-white/10 bg-white/5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url ?? undefined}
                  alt={photo.name}
                  loading="lazy"
                  className="size-full object-cover transition duration-300 hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
