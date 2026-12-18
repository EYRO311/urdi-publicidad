import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Download, History, MessageCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  getQuoteByIdForStaff,
  getQuoteEvents,
  getQuotePayments,
  QUOTE_EVENT_LABELS,
  QUOTE_STATUS_LABELS,
} from "@/lib/quotes";
import { money, formatDateTime } from "@/lib/format";
import { signedEvidenceUrl } from "@/lib/storage";
import { StatusSelect } from "./status-select";
import { PaymentSection } from "./payment-section";
import { EvidenceUploader } from "./evidence-uploader";
import { StatusTracker } from "@/components/cotizador/status-tracker";
import { QuoteCustomizationDetails } from "@/components/cotizador/quote-customization-details";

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
  const payments = await getQuotePayments(quote.id, supabase);
  const waUrl = `https://wa.me/52${normalizePhone(quote.customer_phone)}`;

  // Evidencia (comprobantes de pago y fotos de producción/entrega): el
  // bucket es privado, así que cada vista pide una liga firmada aparte.
  const evidencePaths = new Set<string>();
  for (const p of payments) {
    if (p.evidence_path) evidencePaths.add(p.evidence_path);
  }
  for (const e of events) {
    if (e.type === "evidencia_agregada" && Array.isArray(e.data.paths)) {
      for (const path of e.data.paths as unknown[]) {
        if (typeof path === "string") evidencePaths.add(path);
      }
    }
  }
  const evidenceUrls: Record<string, string> = {};
  await Promise.all(
    Array.from(evidencePaths).map(async (path) => {
      const url = await signedEvidenceUrl(supabase, path);
      if (url) evidenceUrls[path] = url;
    })
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/cotizaciones"
          className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-bold text-accent-foreground transition hover:border-brand hover:bg-soft"
        >
          <ChevronLeft className="size-3.5" /> Cotizaciones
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
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`/q/${quote.public_token}/pdf`}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold text-deep-foreground shadow-md transition hover:-translate-y-0.5 hover:bg-white/15"
            >
              <Download className="size-4" /> PDF
            </a>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#25d366] px-4.5 py-3 text-sm font-bold text-[#0b2a17] shadow-md transition hover:-translate-y-0.5 hover:brightness-95"
            >
              <MessageCircle className="size-4" /> Abrir WhatsApp del cliente
            </a>
          </div>
        </div>
      </section>

      <div className="rounded-[22px] border border-border bg-card p-5 shadow-2xs">
        <StatusTracker status={quote.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_290px]">
        <div className="rounded-[22px] border border-border bg-card p-5 shadow-2xs">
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
                    · {item.qty} {item.unit} · {money(item.unit_price)} c/u
                    {item.discount_pct > 0 && ` · ${item.discount_pct}% desc.`}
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

        <div className="flex flex-col gap-6">
          <div className="rounded-[22px] border border-border bg-card p-5 shadow-2xs">
            <p className="mb-2 text-xs font-bold tracking-wide text-muted-foreground uppercase">
              Estado
            </p>
            <StatusSelect quoteId={quote.id} status={quote.status} />
            <p className="mt-2 text-xs text-muted-foreground">
              Estado actual: <strong className="text-foreground">{QUOTE_STATUS_LABELS[quote.status]}</strong>
            </p>
          </div>

          <PaymentSection
            quoteId={quote.id}
            total={quote.total}
            paymentStatus={quote.payment_status}
            payments={payments}
            evidenceUrls={evidenceUrls}
          />

          <EvidenceUploader quoteId={quote.id} />

          <div className="rounded-[22px] border border-border bg-card p-5 shadow-2xs">
            <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-foreground">
              <History className="size-4 text-cyan" /> Historial
            </h2>
            <ul className="flex flex-col gap-3 border-l-2 border-brand/35 pl-4">
              {events.map((event) => {
                const paths =
                  event.type === "evidencia_agregada" && Array.isArray(event.data.paths)
                    ? (event.data.paths as unknown[]).filter((p): p is string => typeof p === "string")
                    : [];
                const note = typeof event.data.note === "string" ? event.data.note : null;
                return (
                  <li key={event.id} className="text-sm">
                    <p className="font-semibold">{QUOTE_EVENT_LABELS[event.type] ?? event.type}</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(event.created_at)}</p>
                    {note && <p className="mt-1 text-xs text-foreground">{note}</p>}
                    {paths.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {paths.map((path) =>
                          evidenceUrls[path] ? (
                            <a
                              key={path}
                              href={evidenceUrls[path]}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="overflow-hidden rounded-lg border border-border"
                            >
                              {path.match(/\.pdf$/i) ? (
                                <span className="flex size-14 items-center justify-center bg-soft text-[10px] font-bold text-accent-foreground">
                                  PDF
                                </span>
                              ) : (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={evidenceUrls[path]} alt="Evidencia" className="size-14 object-cover" />
                              )}
                            </a>
                          ) : null
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
