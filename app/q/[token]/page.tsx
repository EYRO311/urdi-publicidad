import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, History, MessageCircle } from "lucide-react";
import {
  getQuoteByToken,
  getQuoteEvents,
  QUOTE_EVENT_LABELS,
  QUOTE_STATUS_LABELS,
  STATUS_BADGE_CLASS,
} from "@/lib/quotes";
import { createServiceClient } from "@/lib/supabase/service";
import { SiteHeader } from "@/components/cotizador/site-header";
import { SiteFooter } from "@/components/cotizador/site-footer";
import { WhatsappFab } from "@/components/cotizador/whatsapp-fab";
import { StatusTracker } from "@/components/cotizador/status-tracker";
import { PayQuoteButton } from "@/components/cotizador/pay-quote-button";
import { QuoteCustomizationDetails } from "@/components/cotizador/quote-customization-details";
import { contact } from "@/lib/config";
import { money, formatDateTime } from "@/lib/format";
import { isMercadoPagoConfigured } from "@/lib/mercadopago";

const PAYABLE_STATUSES = ["aceptada", "en_produccion", "lista_para_entregar", "entregada"];

export default async function PublicQuotePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const quote = await getQuoteByToken(token);

  if (!quote) notFound();

  const events = await getQuoteEvents(quote.id, createServiceClient());
  const waUrl = `https://wa.me/52${contact.whatsapp}?text=${encodeURIComponent(
    `Hola, tengo una consulta sobre mi cotización #${quote.folio}`
  )}`;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pt-9 pb-16">
        <div className="mb-4 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-bold text-accent-foreground transition hover:border-brand hover:bg-soft"
          >
            <ArrowLeft className="size-3.5" /> Catálogo
          </Link>
          <a
            href={`/q/${quote.public_token}/pdf`}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-bold text-accent-foreground transition hover:border-brand hover:bg-soft"
          >
            <Download className="size-3.5" /> Descargar PDF
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-deep p-6 text-deep-foreground">
          <div>
            <p className="text-xs font-bold tracking-wide text-lime uppercase">Cotización</p>
            <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">{quote.folio}</h1>
            <p className="mt-1 text-sm text-deep-foreground/80">
              {quote.customer_name} · creada el {formatDateTime(quote.created_at)}
            </p>
          </div>
          <span
            className={`rounded-full border px-3.5 py-1 text-xs font-extrabold ${STATUS_BADGE_CLASS[quote.status] ?? STATUS_BADGE_CLASS.nueva
              }`}
          >
            {QUOTE_STATUS_LABELS[quote.status]}
          </span>
        </div>

        <div className="mt-6 rounded-[24px] border border-border bg-card p-5">
          <StatusTracker status={quote.status} />
        </div>

        <div className="mt-6 rounded-[24px] border border-border bg-card p-5 shadow-2xs">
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
                  <QuoteCustomizationDetails customization={item.customization} />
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

        {quote.payment_status === "pendiente" && PAYABLE_STATUSES.includes(quote.status) && (
          <div className="mt-6 rounded-[24px] border border-border bg-card p-5">
            <h2 className="mb-3 text-sm font-bold text-foreground">Pago</h2>
            <p className="mb-3 text-xs text-muted-foreground">
              Tu cotización fue aceptada. Puedes pagar en línea con tarjeta o acordar otra forma de
              pago con nosotros.
            </p>
            {isMercadoPagoConfigured() && <PayQuoteButton publicToken={quote.public_token} />}
          </div>
        )}
        {quote.payment_status === "aprobado" && (
          <div className="mt-6 rounded-2xl border border-brand/35 bg-soft px-4 py-3 text-sm font-semibold text-accent-foreground">
            Pago recibido. Gracias.
          </div>
        )}

        <div className="mt-6 rounded-[24px] border border-border bg-card p-5">
          <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-foreground">
            <History className="size-4 text-cyan" /> Seguimiento
          </h2>
          <ul className="flex flex-col gap-3 border-l-2 border-brand/35 pl-4">
            {events.map((event) => (
              <li key={event.id} className="text-sm">
                <p className="font-semibold text-foreground">
                  {QUOTE_EVENT_LABELS[event.type] ?? event.type}
                </p>
                <p className="text-xs text-muted-foreground">{formatDateTime(event.created_at)}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#25d366] px-5 text-sm font-bold text-[#0b2a17] shadow-md transition hover:-translate-y-0.5 hover:brightness-95"
          >
            <MessageCircle className="size-4.5" /> Consultar esta cotización por WhatsApp
          </a>
        </div>
      </main>
      <SiteFooter />
      <WhatsappFab />
    </>
  );
}
