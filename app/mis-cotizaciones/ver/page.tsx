import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { verifyEmailLookupToken } from "@/lib/email-lookup-token";
import { getQuotesByEmail, QUOTE_STATUS_LABELS, STATUS_BADGE_CLASS } from "@/lib/quotes";
import { SiteHeader } from "@/components/cotizador/site-header";
import { SiteFooter } from "@/components/cotizador/site-footer";
import { WhatsappFab } from "@/components/cotizador/whatsapp-fab";
import { money, formatDateTime } from "@/lib/format";

export default async function VerMisCotizacionesPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const result = token ? verifyEmailLookupToken(token) : { error: "formato" as const };

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pt-9 pb-16">
        {"error" in result ? (
          <div className="flex flex-col items-center gap-3 rounded-[24px] border border-coral/35 bg-coral-soft p-8 text-center">
            <AlertTriangle className="size-6 text-coral" />
            <p className="font-semibold text-coral-foreground">
              Esta liga ya no es válida. Puede que haya vencido (dura 15 minutos) o esté incompleta.
            </p>
            <Link
              href="/mis-cotizaciones"
              className="rounded-full border border-border bg-card px-4 py-2 text-sm font-bold text-accent-foreground transition hover:border-brand hover:bg-soft"
            >
              Pedir una nueva liga
            </Link>
          </div>
        ) : (
          <QuoteList email={result.email} />
        )}
      </main>
      <SiteFooter />
      <WhatsappFab />
    </>
  );
}

async function QuoteList({ email }: { email: string }) {
  const quotes = await getQuotesByEmail(email);

  return (
    <>
      <h1 className="font-heading text-2xl font-extrabold">Tus cotizaciones</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">{email}</p>

      {quotes.length === 0 ? (
        <p className="rounded-[24px] border border-border bg-card p-5 text-sm text-muted-foreground">
          No encontramos cotizaciones con este correo.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {quotes.map((q) => (
            <li key={q.public_token}>
              <Link
                href={`/q/${q.public_token}`}
                className="flex items-center justify-between gap-3 rounded-[20px] border border-border bg-card p-4 transition hover:border-brand"
              >
                <div>
                  <p className="text-sm font-bold text-foreground">{q.folio}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(q.created_at)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-heading text-sm font-bold">{money(q.total)}</span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${STATUS_BADGE_CLASS[q.status]}`}
                  >
                    {QUOTE_STATUS_LABELS[q.status]}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
