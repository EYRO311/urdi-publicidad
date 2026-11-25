import Link from "next/link";
import type { Category } from "@/lib/types";
import { contact, siteConfig } from "@/lib/config";

export function SiteFooter({ categories }: { categories: Category[] }) {
  return (
    <footer className="mt-16 bg-deep py-12 text-deep-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-3">
        <div>
          <div className="mb-2.5 flex items-center gap-2 font-heading text-lg font-extrabold">
            <span className="inline-block size-6 -rotate-8 rounded-[8px] bg-lime" />
            {siteConfig.name}
          </div>
          <p className="max-w-[34ch] text-sm leading-relaxed opacity-80">{siteConfig.description}</p>
        </div>
        <div>
          <h4 className="mb-2.5 text-sm font-semibold text-lime">Categorías</h4>
          <ul className="flex flex-col gap-1.5 text-sm opacity-85">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/categoria/${c.slug}`} className="transition hover:text-lime">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-2.5 text-sm font-semibold text-lime">Contacto</h4>
          <ul className="flex flex-col gap-1.5 text-sm opacity-85">
            <li>
              <a
                href={`https://wa.me/52${contact.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-lime"
              >
                WhatsApp: {contact.whatsapp}
              </a>
            </li>
            <li>Tel: {contact.phone}</li>
            <li>{contact.email}</li>
            <li>
              <a
                href={contact.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline transition hover:text-lime"
              >
                {contact.location}
              </a>
            </li>
            <li>{contact.schedule}</li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-8 max-w-6xl border-t border-white/15 px-4 pt-5 text-[13px] opacity-70">
        {siteConfig.name} Publicidad · Ciudad de México · Precios y tiempos sujetos a confirmación de diseño.
      </div>
    </footer>
  );
}
