import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, History, MessageCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getQuoteByIdForStaff, getQuoteEvents, QUOTE_EVENT_LABELS, QUOTE_STATUS_LABELS } from "@/lib/quotes";
import { money, formatDateTime } from "@/lib/format";
import { StatusSelect } from "./status-select";

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.slice(-10);
}

export default async function AdminCotizacionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const quote = await getQuoteByIdForStaff(id, supabase);
  if (!quote) notFound();

  const events = await getQuoteEvents(quote.id, supabase);
  const waUrl = `https://wa.me/52${normalizePhone(quote.customer_phone)}`;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/cotizaciones"
          className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" /> Cotizaciones
        </Link>
      </div>

      <section className="rounded-[24px] bg-deep p-6 text-deep-foreground shadow-sm sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-lime uppercase">
              {quote.folio}
            </span>
            <h1 className="font-heading text-2xl leading-tight font-extrabold sm:text-3xl">
              {quote.customer_name}
            </h1>
            <p className="mt-1 text-sm text-deep-foreground/80">
              {quote.customer_phone}
              {quote.customer_email ? ` · ${quote.customer_email}` : ""} · creada el{" "}
              {formatDateTime(quote.created_at)}
            </p>
          </div>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-xl bg-[#25d366] px-4 py-2.5 text-sm font-semibold text-[#0b2a17]"
          >
            <MessageCircle className="size-4" /> Abrir WhatsApp del cliente
          </a>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="rounded-[20px] border border-border bg-card p-5">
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
                    · {item.qty} {item.unit} · {money(item.unit_price)} c/u
                    {item.discount_pct > 0 && ` · ${item.discount_pct}% desc.`}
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

        <div className="flex flex-col gap-6">
          <div className="rounded-[20px] border border-border bg-card p-5">
            <p className="mb-2 text-xs font-bold tracking-wide text-muted-foreground uppercase">Estado</p>
            <StatusSelect quoteId={quote.id} status={quote.status} />
            <p className="mt-2 text-xs text-muted-foreground">
              Estado actual: <strong>{QUOTE_STATUS_LABELS[quote.status]}</strong>
            </p>
          </div>

          <div className="rounded-[20px] border border-border bg-card p-5">
            <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-muted-foreground">
              <History className="size-4" /> Historial
            </h2>
            <ul className="flex flex-col gap-3 border-l-2 border-border pl-4">
              {events.map((event) => (
                <li key={event.id} className="text-sm">
                  <p className="font-semibold">{QUOTE_EVENT_LABELS[event.type] ?? event.type}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(event.created_at)}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
