"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Paperclip } from "lucide-react";
import { money, formatDateTime } from "@/lib/format";
import { PAYMENT_METHOD_LABELS, type PaymentMethod, type QuotePaymentRecord } from "@/lib/quotes";
import { recordManualPayment } from "./actions";

const MANUAL_METHODS: PaymentMethod[] = ["efectivo", "transferencia", "terminal"];

export function PaymentSection({
  quoteId,
  total,
  paymentStatus,
  payments,
  evidenceUrls,
}: {
  quoteId: string;
  total: number;
  paymentStatus: "pendiente" | "aprobado" | "rechazado";
  payments: QuotePaymentRecord[];
  evidenceUrls: Record<string, string>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [method, setMethod] = useState<PaymentMethod>("efectivo");
  const [amount, setAmount] = useState(String(total));
  const [reference, setReference] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await recordManualPayment(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (fileRef.current) fileRef.current.value = "";
      setFileName(null);
      router.refresh();
    });
  };

  return (
    <div className="rounded-[22px] border border-border bg-card p-5 shadow-2xs">
      <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-foreground">
        <CreditCard className="size-4 text-cyan" /> Pago
      </h2>

      <p className="mb-3 text-xs font-bold tracking-wide text-muted-foreground uppercase">
        Estado:{" "}
        <span className="text-foreground">
          {paymentStatus === "aprobado" ? "Pagado" : paymentStatus === "rechazado" ? "Rechazado" : "Pendiente"}
        </span>
      </p>

      {payments.length > 0 && (
        <ul className="mb-4 flex flex-col gap-2">
          {payments.map((p) => (
            <li key={p.id} className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                {PAYMENT_METHOD_LABELS[p.method]} · {formatDateTime(p.created_at)}
                {p.reference ? ` · ${p.reference}` : ""}
                {p.evidence_path && evidenceUrls[p.evidence_path] && (
                  <>
                    {" · "}
                    <a
                      href={evidenceUrls[p.evidence_path]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-semibold text-accent-foreground underline"
                    >
                      <Paperclip className="size-3" /> comprobante
                    </a>
                  </>
                )}
              </span>
              <span className="font-semibold text-foreground">{money(p.amount)}</span>
            </li>
          ))}
        </ul>
      )}

      {paymentStatus !== "aprobado" && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <input type="hidden" name="quoteId" value={quoteId} />
          <select
            name="method"
            value={method}
            onChange={(e) => setMethod(e.target.value as PaymentMethod)}
            disabled={isPending}
            className="urdi-select h-10 rounded-xl border-2 border-border bg-background px-3 text-sm font-bold text-foreground outline-none focus:border-brand"
          >
            {MANUAL_METHODS.map((m) => (
              <option key={m} value={m}>
                {PAYMENT_METHOD_LABELS[m]}
              </option>
            ))}
          </select>
          <input
            type="number"
            name="amount"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={isPending}
            placeholder="Monto"
            className="h-10 rounded-xl border-2 border-border bg-background px-3 text-sm font-medium text-foreground outline-none focus:border-brand"
          />
          <input
            type="text"
            name="reference"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            disabled={isPending}
            placeholder="Referencia (opcional)"
            className="h-10 rounded-xl border-2 border-border bg-background px-3 text-sm font-medium text-foreground outline-none focus:border-brand"
          />
          <label className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed border-border bg-background px-3 text-sm font-medium text-muted-foreground transition hover:border-brand">
            <Paperclip className="size-3.5 shrink-0" />
            <span className="truncate">{fileName ?? "Comprobante (opcional)"}</span>
            <input
              ref={fileRef}
              type="file"
              name="evidence"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              disabled={isPending}
              className="hidden"
              onChange={(e) => setFileName(e.currentTarget.files?.[0]?.name ?? null)}
            />
          </label>
          <button
            type="submit"
            disabled={isPending}
            className="h-10 rounded-xl bg-brand text-sm font-bold text-brand-foreground transition hover:brightness-95 disabled:opacity-60"
          >
            Registrar pago
          </button>
          {error && (
            <p className="rounded-lg bg-coral-soft px-2.5 py-1 text-xs font-medium text-coral-foreground">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
