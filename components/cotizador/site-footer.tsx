import Image from "next/image";
import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getCategories } from "@/lib/catalog";
import { contact, footerProductsColumns, siteConfig } from "@/lib/config";
import { FooterWaveTop } from "./wave-divider";

export async function SiteFooter() {
  let activeSlugs = new Set<string>();
  try {
    const categories = await getCategories();
    activeSlugs = new Set(categories.map((c) => c.slug));
  } catch {
    // Si falla la consulta de categorías, los enlaces caen a /#categorias sin romper el pie.
  }

  return (
    <div className="mt-10">
      <FooterWaveTop />
      <footer className="bg-gradient-to-r from-[#007d00] via-[#009400] to-[#008400] pt-8 pb-12 text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-[1.25fr_1.05fr_1.1fr]">
        {/* Columna izquierda: Logo Urdi + sello +20 años según boceto */}
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <Image
              src="/logo-urdi.png"
              alt={`${siteConfig.name} Publicidad`}
              width={220}
              height={123}
              className="h-auto w-[215px] drop-shadow-sm"
            />
            <span className="rounded-full border border-white/25 bg-white/12 px-3 py-0.5 font-heading text-xs font-bold text-lime">
              +20 años
            </span>
          </div>
          <p className="max-w-[38ch] text-sm leading-relaxed text-white/90">
            {siteConfig.footerDescription}
          </p>
        </div>

        {/* Columna central: Productos en 2 subcolumnas */}
        <div>
          <h4 className="mb-3 font-heading text-sm font-bold tracking-wider text-lime uppercase">
            Productos
          </h4>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm font-medium text-white/95">
            {footerProductsColumns.map((column, colIdx) => (
              <ul key={colIdx} className="flex flex-col gap-2">
                {column.map((item) => {
                  const href = activeSlugs.has(item.slug)
                    ? `/categoria/${item.slug}`
                    : "/#categorias";
                  return (
                    <li key={item.label}>
                      <Link
                        href={href}
                        className="inline-flex items-center gap-1.5 transition hover:translate-x-0.5 hover:text-lime"
                      >
                        <span className="size-1.5 shrink-0 rounded-full bg-lime/80" aria-hidden />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
        </div>

        {/* Columna derecha: Contacto (E-mail y Tel / WhatsApp + dirección con íconos) */}
        <div>
          <h4 className="mb-3 font-heading text-sm font-bold tracking-wider text-lime uppercase">
            Contacto
          </h4>

          <p className="mb-1.5 text-[11px] font-bold tracking-wider text-white/75 uppercase">
            E-mail
          </p>
          <ul className="mb-4 flex flex-col gap-2 text-sm text-white">
            {contact.emails.map((email) => (
              <li key={email} className="flex items-center gap-2.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/14 text-lime">
                  <Mail className="size-3.5" aria-hidden />
                </span>
                <a href={`mailto:${email}`} className="font-medium transition hover:text-lime hover:underline">
                  {email}
                </a>
              </li>
            ))}
          </ul>

          <p className="mb-1.5 text-[11px] font-bold tracking-wider text-white/75 uppercase">
            Tel / WhatsApp
          </p>
          <ul className="flex flex-col gap-2 text-sm text-white">
            <li className="flex items-center gap-2.5">
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/14 text-lime">
                <MessageCircle className="size-3.5" aria-hidden />
              </span>
              <a
                href={`https://wa.me/52${contact.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold transition hover:text-lime hover:underline"
              >
                {contact.whatsappFormatted}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/14 text-lime">
                <Phone className="size-3.5" aria-hidden />
              </span>
              <span className="font-medium">{contact.phone}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/14 text-lime">
                <MapPin className="size-3.5" aria-hidden />
              </span>
              <a
                href={contact.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline transition hover:text-lime"
              >
                {contact.address}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/14 text-lime">
                <Clock className="size-3.5" aria-hidden />
              </span>
              <span className="font-medium">{contact.schedule}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-6xl border-t border-white/25 px-4 pt-5 text-[13px] font-medium text-white/85">
        {siteConfig.name} Publicidad · {contact.location} · Precios y tiempos sujetos a confirmación de diseño.
      </div>
      </footer>
    </div>
  );
}
