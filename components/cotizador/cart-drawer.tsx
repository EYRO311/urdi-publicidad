"use client";

import { useState } from "react";
import { MessageCircle, ShoppingBag, Trash2 } from "lucide-react";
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
import { siteConfig } from "@/lib/config";

function buildSummary(
  customerName: string,
  pricedLines: ReturnType<typeof useCart>["pricedLines"],
  totals: ReturnType<typeof useCart>["totals"]
) {
  const greeting = `Hola${customerName ? " " + customerName : ""}, esta es tu cotización de ${siteConfig.name}:`;
  const items = pricedLines
    .map(({ line, lineTotal }) => {
      const opts = line.selectedOptions.map((o) => o.option).join(", ");
      return `• ${line.productName}${opts ? ` (${opts})` : ""} – ${line.qty} ${line.unit}: ${money(lineTotal)}`;
    })
    .join("\n");
  return `${greeting}\n\n${items}\n\nSubtotal: ${money(totals.subtotal)}\nIVA: ${money(totals.iva)}\nTotal: ${money(totals.total)}`;
}

export function CartDrawer() {
  const { pricedLines, removeLine, totals, count } = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const sendWhatsapp = () => {
    const digits = phone.replace(/\D/g, "");
    const text = encodeURIComponent(buildSummary(name, pricedLines, totals));
    const to = digits ? `52${digits}` : "";
    window.open(`https://wa.me/${to}?text=${text}`, "_blank", "noopener");
  };

  const sendMail = () => {
    const body = encodeURIComponent(buildSummary(name, pricedLines, totals));
    const subject = encodeURIComponent(`Tu cotización de ${siteConfig.name}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <Sheet>
      <SheetTrigger className="flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-sm font-semibold whitespace-nowrap">
        <ShoppingBag className="size-4" />
        Mi cotización
        <span className="grid size-5.5 min-w-5.5 place-items-center rounded-full bg-primary px-1 text-xs text-primary-foreground">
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
              placeholder="WhatsApp (10 dígitos)"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={sendWhatsapp}
              disabled={pricedLines.length === 0}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#25d366] py-3 font-semibold text-[#0b2a17] disabled:opacity-50"
            >
              <MessageCircle className="size-4" /> Enviar por WhatsApp
            </button>
            <button
              onClick={sendMail}
              disabled={pricedLines.length === 0}
              className="flex-1 rounded-xl border border-border py-3 font-semibold disabled:opacity-50"
            >
              Correo
            </button>
          </div>
          <p className="text-center text-xs text-muted-foreground">
            En la próxima fase, cada envío quedará con folio y una liga para dar seguimiento.
          </p>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
