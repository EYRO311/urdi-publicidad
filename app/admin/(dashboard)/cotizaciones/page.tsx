import Link from "next/link";
import { Filter, Plus, Search, X } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  listQuotesForStaff,
  QUOTE_STATUS_LABELS,
  QUOTE_STATUSES,
  STATUS_BADGE_CLASS,
  type QuoteStatus,
} from "@/lib/quotes";
import { money, formatDateTime } from "@/lib/format";

function buildFilterHref(params: { q?: string; status?: string; from?: string; to?: string }) {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.status) sp.set("status", params.status);
  if (params.from) sp.set("from", params.from);
  if (params.to) sp.set("to", params.to);
  const qs = sp.toString();
  return qs ? `/admin/cotizaciones?${qs}` : "/admin/cotizaciones";
}

export default async function AdminCotizacionesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; from?: string; to?: string }>;
}) {
  const { q, status, from, to } = await searchParams;
  const supabase = await createClient();

  const validStatus = QUOTE_STATUSES.includes(status as QuoteStatus) ? (status as QuoteStatus) : undefined;
  const hasFilters = Boolean(q || validStatus || from || to);

  const quotes = await listQuotesForStaff(supabase, {
    search: q,
    status: validStatus,
    from: from ? `${from}T00:00:00` : undefined,
    to: to ? `${to}T23:59:59` : undefined,
  });

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-wrap items-start justify-between gap-4 rounded-[24px] bg-deep p-6 text-deep-foreground shadow-sm sm:p-7">
        <div>
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-lime uppercase">
            Seguimiento de clientes
          </span>
          <h1 className="font-heading text-3xl leading-tight font-extrabold sm:text-[2.2rem]">
            Cotizaciones
          </h1>
          <p className="mt-1.5 max-w-[56ch] text-sm text-deep-foreground/80">
            Busca por folio, nombre o teléfono, filtra por estado y da seguimiento a cada pedido.
          </p>
        </div>
        <Link
          href="/admin/cotizaciones/nueva"
          className="inline-flex items-center gap-2 rounded-2xl bg-brand px-4.5 py-3 text-sm font-bold text-brand-foreground shadow-md transition hover:-translate-y-0.5 hover:brightness-95"
        >
          <Plus className="size-4" /> Crear propuesta
        </Link>
      </section>

      {/* Filtros unificados con pastillas rápidas de estado + buscador y fechas */}
      <div className="flex flex-col gap-3 rounded-[22px] border border-border bg-soft/40 p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">
            <Filter className="size-3.5 text-cyan" /> Estado rápido:
          </span>
          <Link
            href={buildFilterHref({ q, from, to })}
            className={`rounded-full border-2 px-3 py-1 text-xs font-bold transition ${!validStatus
              ? "border-deep bg-deep text-lime shadow-xs"
              : "border-transparent bg-card text-muted-foreground hover:border-cyan/60 hover:bg-cyan-soft/45 hover:text-foreground"
              }`}
          >
            Todas
          </Link>
          {QUOTE_STATUSES.map((s) => {
            const active = validStatus === s;
            return (
              <Link
                key={s}
                href={buildFilterHref({ q, status: active ? undefined : s, from, to })}
                className={`rounded-full border-2 px-3 py-1 text-xs font-bold transition ${active
                  ? "border-brand bg-brand text-brand-foreground shadow-xs"
                  : "border-transparent bg-card text-foreground hover:border-cyan/60 hover:bg-cyan-soft/45"
                  }`}
              >
                {QUOTE_STATUS_LABELS[s]}
              </Link>
            );
          })}

          {hasFilters && (
            <Link
              href="/admin/cotizaciones"
              className="ml-auto inline-flex items-center gap-1 rounded-full border border-coral/30 bg-coral-soft px-2.5 py-1 text-xs font-bold text-coral-foreground transition hover:bg-coral hover:text-white"
            >
              <X className="size-3" /> Limpiar
            </Link>
          )}
        </div>

        <form className="flex flex-wrap items-end gap-3 border-t border-border/80 pt-3">
          <label className="flex min-w-[200px] flex-1 flex-col gap-1 text-xs font-bold text-muted-foreground">
            Buscar
            <div className="flex h-10 items-center gap-2 rounded-xl border-2 border-border bg-card px-3 focus-within:border-cyan">
              <Search className="size-4 text-cyan" />
              <input
                type="text"
                name="q"
                defaultValue={q ?? ""}
                placeholder="Folio, nombre o teléfono"
                className="w-full bg-transparent text-sm font-medium text-foreground outline-none"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1 text-xs font-bold text-muted-foreground">
            Estado
            <select
              name="status"
              defaultValue={validStatus ?? ""}
              className="urdi-select h-10 rounded-xl border-2 border-border bg-card px-3 text-sm font-semibold text-foreground outline-none focus:border-brand"
            >
              <option value="">Todos</option>
              {QUOTE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {QUOTE_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-bold text-muted-foreground">
            Desde
            <input
              type="date"
              name="from"
              defaultValue={from ?? ""}
              className="h-10 rounded-xl border-2 border-border bg-card px-3 text-sm font-medium text-foreground outline-none focus:border-cyan"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-bold text-muted-foreground">
            Hasta
            <input
              type="date"
              name="to"
              defaultValue={to ?? ""}
              className="h-10 rounded-xl border-2 border-border bg-card px-3 text-sm font-medium text-foreground outline-none focus:border-cyan"
            />
          </label>

          <button
            type="submit"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand px-5 text-sm font-bold text-brand-foreground shadow-sm shadow-brand/25 transition hover:bg-brand/90 active:scale-[0.98]"
          >
            Filtrar
          </button>
        </form>
      </div>

      <div className="overflow-x-auto rounded-[22px] border border-border bg-card shadow-2xs">
        <table className="w-full text-sm">
          <thead className="bg-soft/75 text-xs font-bold tracking-wide text-muted-foreground uppercase">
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
                <tr key={quote.id} className="border-t border-border transition hover:bg-soft/45">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/cotizaciones/${quote.id}`}
                      className="font-heading font-bold text-cyan-foreground hover:text-brand hover:underline"
                    >
                      {quote.folio}
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-medium">{quote.customer_name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{quote.customer_phone}</td>
                  <td className="px-4 py-3 text-right font-heading font-bold">
                    {money(quote.total)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full border px-2.5 py-1 text-xs font-bold ${STATUS_BADGE_CLASS[quote.status] ?? STATUS_BADGE_CLASS.nueva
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
