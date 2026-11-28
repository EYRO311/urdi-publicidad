import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { contact, footerExplore, siteConfig } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-deep py-12 text-deep-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-3">
        <div>
          <Image
            src="/logo-urdi.png"
            alt={`${siteConfig.name} Publicidad`}
            width={180}
            height={100}
            className="mb-3 h-auto w-[150px]"
          />
          <p className="max-w-[34ch] text-sm leading-relaxed opacity-80">{siteConfig.footerDescription}</p>
        </div>
        <div>
          <h4 className="mb-2.5 text-sm font-semibold text-lime">Explora</h4>
          <ul className="flex flex-col gap-1.5 text-sm opacity-85">
            {footerExplore.map((item) => (
              <li key={item.label}>
                <Link href={item.href} className="transition hover:text-lime">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-2.5 text-sm font-semibold text-lime">Contacto</h4>
          <ul className="flex flex-col gap-1.5 text-sm opacity-85">
            <li className="flex items-center gap-2">
              <MessageCircle className="size-4 shrink-0 opacity-80" aria-hidden />
              <a
                href={`https://wa.me/52${contact.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-lime"
              >
                WhatsApp: {contact.whatsapp}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 opacity-80" aria-hidden />
              Tel: {contact.phone}
            </li>
            {contact.emails.map((email) => (
              <li key={email} className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 opacity-80" aria-hidden />
                <a href={`mailto:${email}`} className="transition hover:text-lime">
                  {email}
                </a>
              </li>
            ))}
            <li className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0 opacity-80" aria-hidden />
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
