import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, ExternalLink, MessageCircle } from "lucide-react";
import { getQuoteByToken } from "@/lib/quotes";
import { SiteHeader } from "@/components/cotizador/site-header";
import { SiteFooter } from "@/components/cotizador/site-footer";
import { QuoteCustomizationDetails } from "@/components/cotizador/quote-customization-details";
import { contact, siteConfig } from "@/lib/config";
import { money } from "@/lib/format";

export default async function QuoteSentPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const quote = await getQuoteByToken(token);

  if (!quote) notFound();

  const waText = encodeURIComponent(`Hola, quiero mi cotización #${quote.folio}`);
  const waUrl = `https://wa.me/52${contact.whatsapp}?text=${waText}`;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pt-10 pb-16">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-soft text-brand">
            <CheckCircle2 className="size-8" />
          </span>
          <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">¡Cotización enviada!</h1>
          <p className="text-sm text-muted-foreground">
            Guarda tu folio: también puedes consultar tu propuesta y estado en cualquier momento.
          </p>
          <p className="mt-1 rounded-full border border-cyan/35 bg-cyan-soft px-4 py-1.5 font-heading text-lg font-extrabold text-cyan-foreground">
            {quote.folio}
          </p>
        </div>

        <div className="mt-8 rounded-[24px] border border-border bg-card p-5 shadow-2xs">
          <ul className="flex flex-col gap-3">
            {quote.items.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 border-b border-dashed border-border pb-3 last:border-0 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">{item.product_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.category_name}
                    {item.options.length > 0 && ` · ${item.options.map((o) => o.option).join(", ")}`}{" "}
                    · {item.qty} {item.unit}
                  </p>
                  <QuoteCustomizationDetails customization={item.customization} compact />
                </div>
                <span className="font-heading text-sm font-bold whitespace-nowrap">
                  {money(item.line_total)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-1 border-t border-border pt-4 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span className="font-medium text-foreground">{money(quote.subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>IVA (16%)</span>
              <span className="font-medium text-foreground">{money(quote.iva)}</span>
            </div>
            <div className="flex justify-between font-heading text-lg font-extrabold">
              <span>Total</span>
              <span className="text-brand">{money(quote.total)}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#25d366] px-5 font-bold text-[#0b2a17] shadow-md transition hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0"
          >
            <MessageCircle className="size-4.5" /> Recibir por WhatsApp
          </a>
          <Link
            href={`/q/${quote.public_token}`}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl border-2 border-cyan/35 bg-card px-5 font-bold text-foreground transition hover:border-cyan hover:bg-cyan-soft/50"
          >
            Ver mi cotización y su seguimiento <ExternalLink className="size-4 text-cyan" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-1.5 pt-1 text-sm font-semibold text-accent-foreground hover:underline"
          >
            <ArrowLeft className="size-4" /> Volver al catálogo
          </Link>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Un asesor de {siteConfig.name} te contactará para confirmar diseño y tiempos de entrega.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
