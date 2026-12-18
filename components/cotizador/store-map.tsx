import { Clock, ExternalLink, MapPin, MessageCircle, Phone } from "lucide-react";
import { contact, siteConfig } from "@/lib/config";
import { RubberStampBadge } from "./stitch-effects";

export function StoreMap() {
  const waHref = `https://wa.me/52${contact.whatsapp}?text=${encodeURIComponent(
    `Hola ${siteConfig.name}, quiero visitar la tienda o cotizar un pedido.`
  )}`;

  return (
    <section id="ubicacion" className="py-10">
      <div className="relative grid overflow-hidden rounded-[24px] border border-border bg-white shadow-[0_14px_34px_-18px_rgba(0,60,0,0.14)] lg:grid-cols-[0.95fr_1.05fr]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-1.5 bg-gradient-to-r from-[#008400] via-[#00dd00] to-[#00b800]"
        />
        <div className="relative flex flex-col justify-between gap-5 p-6 sm:p-8">
          <RubberStampBadge
            topText="URDI"
            centerText="CDMX"
            bottomText="LOCAL 3"
            color="#008400"
            size={74}
            rotate="10deg"
            delay="1.8s"
            className="absolute top-5 right-5 hidden sm:block"
          />
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-soft px-3 py-1 text-xs font-bold text-accent-foreground">
              <MapPin className="size-3.5 text-brand" /> Tienda física CDMX
            </span>
            <h2 className="font-heading text-2xl font-extrabold sm:text-[1.85rem]">
              Visítanos en el Centro de CDMX
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Pasa a conocer materiales, recoger tu pedido o revisar tu diseño directamente con
              nuestro equipo.
            </p>

            <ul className="mt-5 flex flex-col gap-3 text-sm font-medium text-foreground">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl border border-brand/20 bg-soft text-brand">
                  <MapPin className="size-4" />
                </span>
                <div>
                  <p className="font-bold">{contact.address}</p>
                  <p className="text-xs text-muted-foreground">Ciudad de México</p>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-cyan/20 bg-cyan-soft text-cyan">
                  <Clock className="size-4" />
                </span>
                <span>{contact.schedule}</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-brand/20 bg-soft text-deep">
                  <Phone className="size-4" />
                </span>
                <span>
                  {contact.whatsappFormatted} · {contact.phone}
                </span>
              </li>
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={contact.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#102414] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:-translate-y-0.5 hover:bg-brand hover:shadow-md"
            >
              Abrir en Google Maps <ExternalLink className="size-4 text-lime" />
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4.5 py-2.5 text-sm font-bold text-foreground transition hover:-translate-y-0.5 hover:border-[#25d366] hover:bg-soft/75"
            >
              <MessageCircle className="size-4 text-[#25d366]" />
              WhatsApp
            </a>
          </div>
        </div>

        <div className="relative min-h-[280px] border-t border-border bg-soft/40 lg:min-h-[340px] lg:border-t-0 lg:border-l">
          <iframe
            title={`Mapa de ${siteConfig.name} Publicidad — ${contact.address}`}
            src={contact.mapsEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="size-full min-h-[280px] border-0 lg:min-h-[340px]"
          />
        </div>
      </div>
    </section>
  );
}
