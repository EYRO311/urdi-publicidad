import type { Category } from "@/lib/types";
import { contact, siteConfig } from "@/lib/config";

export function SiteFooter({ categories }: { categories: Category[] }) {
  return (
    <footer className="mt-16 bg-deep py-10 text-deep-foreground">
      <div className="mx-auto grid max-w-5xl gap-6 px-4 sm:grid-cols-3">
        <div>
          <div className="mb-2 flex items-center gap-2 font-heading text-lg font-extrabold">
            <span className="inline-block size-6 -rotate-8 rounded-[8px] bg-lime" />
            {siteConfig.name}
          </div>
          <p className="max-w-[34ch] text-sm opacity-80">{siteConfig.description}</p>
        </div>
        <div>
          <h4 className="mb-2.5 text-sm font-semibold text-lime">Productos</h4>
          <ul className="flex flex-col gap-1.5 text-sm opacity-80">
            {categories.map((c) => (
              <li key={c.id}>{c.name}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-2.5 text-sm font-semibold text-lime">Contacto</h4>
          <ul className="flex flex-col gap-1.5 text-sm opacity-80">
            <li>WhatsApp: {contact.whatsapp}</li>
            <li>{contact.email}</li>
            <li>
              <a href={contact.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline">
                {contact.location}
              </a>
            </li>
            <li>{contact.schedule}</li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-7 max-w-5xl border-t border-white/15 px-4 pt-4.5 text-[13px] opacity-70">
        Productos, precios y datos de contacto por confirmar con el negocio.
      </div>
    </footer>
  );
}
