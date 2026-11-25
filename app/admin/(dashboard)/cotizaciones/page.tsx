import Link from "next/link";
import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { listQuotesForStaff, QUOTE_STATUS_LABELS, QUOTE_STATUSES, type QuoteStatus } from "@/lib/quotes";
import { money, formatDateTime } from "@/lib/format";

const STATUS_BADGE_CLASS: Record<string, string> = {
  nueva: "bg-soft text-accent-foreground border-primary/30",
  enviada: "bg-lime/40 text-[#12291c] border-lime",
  aceptada: "bg-ok/20 text-ok border-ok/40",
  rechazada: "bg-destructive/10 text-destructive border-destructive/30",
};

export default async function AdminCotizacionesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; from?: string; to?: string }>;
}) {
  const { q, status, from, to } = await searchParams;
  const supabase = await createClient();

  const validStatus = QUOTE_STATUSES.includes(status as QuoteStatus) ? (status as QuoteStatus) : undefined;

  const quotes = await listQuotesForStaff(supabase, {
    search: q,
    status: validStatus,
    from: from ? `${from}T00:00:00` : undefined,
    to: to ? `${to}T23:59:59` : undefined,
  });

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-[24px] bg-deep p-6 text-deep-foreground shadow-sm sm:p-7">
        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-lime uppercase">
          Seguimiento de clientes
        </span>
        <h1 className="font-heading text-3xl leading-tight font-extrabold sm:text-[2.2rem]">Cotizaciones</h1>
        <p className="mt-1.5 max-w-[56ch] text-sm text-deep-foreground/80">
          Busca por folio, nombre o teléfono, filtra por estado y da seguimiento a cada pedido.
        </p>
      </section>

      <form className="flex flex-wrap items-end gap-3 rounded-[20px] border border-border bg-card p-4">
        <label className="flex flex-1 min-w-[200px] flex-col gap-1 text-xs font-semibold text-muted-foreground">
          Buscar
          <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2">
            <Search className="size-4 text-muted-foreground" />
            <input
              type="text"
              name="q"
              defaultValue={q ?? ""}
              placeholder="Folio, nombre o teléfono"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
          Estado
          <select
            name="status"
            defaultValue={validStatus ?? ""}
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="">Todos</option>
            {QUOTE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {QUOTE_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
          Desde
          <input
            type="date"
            name="from"
            defaultValue={from ?? ""}
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
          Hasta
          <input
            type="date"
            name="to"
            defaultValue={to ?? ""}
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
        </label>

        <button
          type="submit"
          className="rounded-xl bg-foreground px-4 py-2 text-sm font-semibold text-background transition hover:bg-primary hover:text-primary-foreground"
        >
          Filtrar
        </button>
      </form>

      <div className="overflow-hidden rounded-[20px] border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-soft text-xs font-bold tracking-wide text-muted-foreground uppercase">
            <tr>
              <th className="px-4 py-3 text-left">Folio</th>
              <th className="px-4 py-3 text-left">Cliente</th>
              <th className="px-4 py-3 text-left">Teléfono</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-left">Estado</th>
              <th className="px-4 py-3 text-left">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {quotes.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                  No hay cotizaciones que coincidan con la búsqueda.
                </td>
              </tr>
            ) : (
              quotes.map((quote) => (
                <tr key={quote.id} className="border-t border-border hover:bg-soft/50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/cotizaciones/${quote.id}`}
                      className="font-semibold text-accent-foreground hover:underline"
                    >
                      {quote.folio}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{quote.customer_name}</td>
                  <td className="px-4 py-3">{quote.customer_phone}</td>
                  <td className="px-4 py-3 text-right font-semibold">{money(quote.total)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full border px-2.5 py-1 text-xs font-bold ${
                        STATUS_BADGE_CLASS[quote.status] ?? STATUS_BADGE_CLASS.nueva
                      }`}
                    >
                      {QUOTE_STATUS_LABELS[quote.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {formatDateTime(quote.created_at)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
