import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { getQuoteByToken } from "@/lib/quotes";
import { getCategories } from "@/lib/catalog";
import { SiteHeader } from "@/components/cotizador/site-header";
import { SiteFooter } from "@/components/cotizador/site-footer";
import { contact, siteConfig } from "@/lib/config";
import { money } from "@/lib/format";

export default async function QuoteSentPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const [quote, categories] = await Promise.all([getQuoteByToken(token), getCategories()]);

  if (!quote) notFound();

  const waText = encodeURIComponent(`Hola, quiero mi cotización #${quote.folio}`);
  const waUrl = `https://wa.me/52${contact.whatsapp}?text=${waText}`;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pt-10 pb-16">
        <div className="flex flex-col items-center gap-2 text-center">
          <CheckCircle2 className="size-12 text-primary" />
          <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">¡Cotización enviada!</h1>
          <p className="text-sm text-muted-foreground">
            Guarda tu folio: también puedes consultarlo en cualquier momento.
          </p>
          <p className="mt-1 rounded-full bg-soft px-4 py-1.5 font-heading text-lg font-bold text-accent-foreground">
            {quote.folio}
          </p>
        </div>

        <div className="mt-8 rounded-[22px] border border-border bg-card p-5">
          <ul className="flex flex-col gap-3">
            {quote.items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 border-b border-dashed border-border pb-3 last:border-0 last:pb-0">
                <div>
                  <p className="text-sm font-semibold">{item.product_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.category_name}
                    {item.options.length > 0 && ` · ${item.options.map((o) => o.option).join(", ")}`}{" "}
                    · {item.qty} {item.unit}
                  </p>
                </div>
                <span className="text-sm font-semibold whitespace-nowrap">{money(item.line_total)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-1 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{money(quote.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>IVA (16%)</span>
              <span>{money(quote.iva)}</span>
            </div>
            <div className="flex justify-between font-heading text-lg font-bold">
              <span>Total</span>
              <span>{money(quote.total)}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl bg-[#25d366] py-3 font-semibold text-[#0b2a17]"
          >
            <MessageCircle className="size-4" /> Recibir por WhatsApp
          </a>
          <Link
            href={`/q/${quote.public_token}`}
            className="flex items-center justify-center gap-2 rounded-xl border border-border py-3 font-semibold transition hover:border-primary/50"
          >
            Ver mi cotización y su seguimiento
          </Link>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Un asesor de {siteConfig.name} te contactará para confirmar diseño y tiempos de entrega.
        </p>
      </main>
      <SiteFooter categories={categories} />
    </>
  );
}
