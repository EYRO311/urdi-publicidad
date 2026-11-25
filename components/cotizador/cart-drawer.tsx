"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShoppingBag, Trash2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { useCart } from "./cart-context";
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
      <SheetTrigger className="flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-sm font-semibold whitespace-nowrap">
        <ShoppingBag className="size-4" />
        Mi cotización
        <span
          suppressHydrationWarning
          className="grid size-5.5 min-w-5.5 place-items-center rounded-full bg-primary px-1 text-xs text-primary-foreground"
        >
          {count}
        </span>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Mi cotización</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-auto px-4">
          {pricedLines.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Aún no agregas productos.
              <br />
              Elige una categoría para empezar.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {pricedLines.map(({ line, lineTotal }) => (
                <li
                  key={line.id}
                  className="flex items-start gap-3 border-b border-dashed border-border pb-3"
                >
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{line.productName}</p>
                    <p className="text-xs text-muted-foreground">
                      {line.categoryName}
                      {line.selectedOptions.length > 0 &&
                        ` · ${line.selectedOptions.map((o) => o.option).join(", ")}`}{" "}
                      · {line.qty} {line.unit}
                    </p>
                    <button
                      onClick={() => removeLine(line.id)}
                      className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground underline"
                    >
                      <Trash2 className="size-3" /> Quitar
                    </button>
                  </div>
                  <span className="text-sm font-semibold whitespace-nowrap">{money(lineTotal)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <SheetFooter className="gap-3 border-t border-border">
          <div className="flex flex-col gap-1 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{money(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>IVA (16%)</span>
              <span>{money(totals.iva)}</span>
            </div>
            <div className="flex justify-between font-heading text-lg font-bold">
              <span>Total</span>
              <span>{money(totals.total)}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Input placeholder="Nombre del cliente" value={name} onChange={(e) => setName(e.target.value)} />
            <Input
              placeholder="WhatsApp del cliente (10 dígitos)"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Input
              placeholder="Correo (opcional)"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <button
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
            className="flex items-center justify-center gap-2 rounded-xl bg-foreground py-3 font-semibold text-background transition hover:bg-primary hover:text-primary-foreground disabled:opacity-50"
          >
            {submitting && <Loader2 className="size-4 animate-spin" />}
            {submitting ? "Enviando..." : "Enviar cotización"}
          </button>
          <p className="text-center text-xs text-muted-foreground">
            Al enviar recibes un folio y una liga para dar seguimiento, con botón directo a WhatsApp.
          </p>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
