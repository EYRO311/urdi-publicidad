import { notFound } from "next/navigation";
import { History } from "lucide-react";
import { getQuoteByToken, getQuoteEvents, QUOTE_EVENT_LABELS, QUOTE_STATUS_LABELS } from "@/lib/quotes";
import { getCategories } from "@/lib/catalog";
import { createServiceClient } from "@/lib/supabase/service";
import { SiteHeader } from "@/components/cotizador/site-header";
import { SiteFooter } from "@/components/cotizador/site-footer";
import { WhatsappFab } from "@/components/cotizador/whatsapp-fab";
import { money, formatDateTime } from "@/lib/format";

const STATUS_BADGE_CLASS: Record<string, string> = {
  nueva: "bg-soft text-accent-foreground border-primary/30",
  enviada: "bg-lime/40 text-[#12291c] border-lime",
  aceptada: "bg-ok/20 text-ok border-ok/40",
  rechazada: "bg-destructive/10 text-destructive border-destructive/30",
};

export default async function PublicQuotePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const [quote, categories] = await Promise.all([getQuoteByToken(token), getCategories()]);

  if (!quote) notFound();

  const events = await getQuoteEvents(quote.id, createServiceClient());

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pt-10 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">Cotización</p>
            <h1 className="font-heading text-2xl font-extrabold">{quote.folio}</h1>
          </div>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-bold ${
              STATUS_BADGE_CLASS[quote.status] ?? STATUS_BADGE_CLASS.nueva
            }`}
          >
            {QUOTE_STATUS_LABELS[quote.status]}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {quote.customer_name} · creada el {formatDateTime(quote.created_at)}
        </p>

        <div className="mt-6 rounded-[22px] border border-border bg-card p-5">
          <ul className="flex flex-col gap-3">
            {quote.items.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 border-b border-dashed border-border pb-3 last:border-0 last:pb-0"
              >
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

        <div className="mt-6">
          <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-muted-foreground">
            <History className="size-4" /> Seguimiento
          </h2>
          <ul className="flex flex-col gap-2 border-l-2 border-border pl-4">
            {events.map((event) => (
              <li key={event.id} className="text-sm">
                <p className="font-semibold">{QUOTE_EVENT_LABELS[event.type] ?? event.type}</p>
                <p className="text-xs text-muted-foreground">{formatDateTime(event.created_at)}</p>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <SiteFooter categories={categories} />
      <WhatsappFab />
    </>
  );
}
