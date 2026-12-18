"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, ShoppingBag, Trash2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { useCart } from "./cart-context";
import { QuoteCustomizationDetails } from "./quote-customization-details";
import { money } from "@/lib/format";
import { createQuote } from "@/app/cotizacion/actions";

export function CartDrawer() {
  const router = useRouter();
  const { lines, pricedLines, removeLine, clear, totals, count } = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const phoneDigits = phone.replace(/\D/g, "");
  const canSubmit = pricedLines.length > 0 && name.trim().length > 0 && phoneDigits.length === 10;

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const result = await createQuote({
        customerName: name.trim(),
        customerPhone: phoneDigits,
        customerEmail: email.trim() || undefined,
        lines: lines.map((line) => ({
          productId: line.productId,
          qty: line.qty,
          optionIds: line.selectedOptions.map((o) => o.optionId),
          customization: line.customization ?? null,
        })),
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      clear();
      router.push(`/cotizacion/enviada/${result.token}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet>
      <SheetTrigger className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#111612] py-2 pr-2 pl-3 text-sm font-bold text-white shadow-xs whitespace-nowrap transition hover:bg-[#008400] active:scale-[0.98] lg:pl-4">
        <ShoppingBag className="size-4 text-[#00dd00] transition group-hover:scale-105" />
        <span className="hidden lg:inline">Mi cotización</span>
        <span
          suppressHydrationWarning
          className={`grid size-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-extrabold tabular-nums transition ${
            count > 0 ? "bg-[#00dd00] text-[#081c08]" : "bg-[#00dd00] text-[#081c08]"
          }`}
        >
          {count}
        </span>
      </SheetTrigger>

      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader className="border-b border-border bg-soft/45 pb-4">
          <span className="w-fit rounded-full bg-cyan-soft px-2.5 py-0.5 text-[11px] font-bold text-cyan-foreground">
            Cotizador al instante
          </span>
          <SheetTitle className="font-heading text-xl font-extrabold">Mi cotización</SheetTitle>
          <SheetDescription>
            Revisa tus productos, confirma tus datos y recibe tu folio al momento.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-auto px-4 py-3">
          {pricedLines.length === 0 ? (
            <div className="my-8 rounded-2xl border border-dashed border-border bg-soft/30 px-5 py-10 text-center">
              <ShoppingBag className="mx-auto mb-2.5 size-7 text-cyan" />
              <p className="font-heading text-base font-bold text-foreground">
                Aún no agregas productos
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Elige opciones y cantidad en cualquier producto para calcular tu propuesta.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {pricedLines.map(({ line, lineTotal, discountPct }) => (
                <li
                  key={line.id}
                  className="flex items-start gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs"
                >
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-sm font-bold text-foreground">{line.productName}</p>
                      {discountPct > 0 && (
                        <span className="rounded-full bg-soft px-2 py-0.5 text-[10px] font-bold text-accent-foreground">
                          -{discountPct}%
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {line.categoryName}
                      {line.selectedOptions.length > 0 &&
                        ` · ${line.selectedOptions.map((o) => o.option).join(", ")}`}{" "}
                      · {line.qty} {line.unit}
                    </p>
                    <QuoteCustomizationDetails customization={line.customization} compact />
                    <button
                      type="button"
                      onClick={() => removeLine(line.id)}
                      className="mt-2 inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground transition hover:border-coral/40 hover:bg-coral-soft hover:text-coral-foreground"
                    >
                      <Trash2 className="size-3" /> Quitar
                    </button>
                  </div>
                  <span className="font-heading text-sm font-extrabold whitespace-nowrap text-foreground">
                    {money(lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <SheetFooter className="gap-3 border-t border-border bg-card">
          <div className="flex flex-col gap-1 rounded-2xl bg-soft/50 px-3.5 py-3 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span className="font-medium text-foreground">{money(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>IVA (16%)</span>
              <span className="font-medium text-foreground">{money(totals.iva)}</span>
            </div>
            <div className="mt-1 flex justify-between border-t border-border pt-1.5 font-heading text-lg font-extrabold text-foreground">
              <span>Total</span>
              <span className="text-brand">{money(totals.total)}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Input
              placeholder="Nombre del cliente"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 rounded-xl bg-background"
            />
            <Input
              placeholder="WhatsApp (10 dígitos)"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-10 rounded-xl bg-background"
            />
            <Input
              placeholder="Correo (opcional)"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 rounded-xl bg-background"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-coral/35 bg-coral-soft px-3 py-2 text-xs font-medium text-coral-foreground">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
            className="inline-flex h-11.5 w-full items-center justify-center gap-2 rounded-full bg-[#102414] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-brand active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                Enviar cotización <ArrowRight className="size-4" />
              </>
            )}
          </button>
          <p className="text-center text-[11px] text-muted-foreground">
            Al enviar recibes un folio y una liga de seguimiento con botón directo a WhatsApp.
          </p>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
