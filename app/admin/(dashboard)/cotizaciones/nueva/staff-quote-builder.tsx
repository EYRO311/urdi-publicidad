"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, ShoppingBag, Trash2 } from "lucide-react";
import { CategoryIcon } from "@/components/cotizador/category-icon";
import { CategoryCatalog } from "@/components/cotizador/category-catalog";
import { useStaffQuote } from "@/components/cotizador/staff-quote-context";
import { Input } from "@/components/ui/input";
import { money } from "@/lib/format";
import { createStaffQuote } from "./actions";
import type { Category, VolumeTier } from "@/lib/types";

const PAYMENT_METHODS = [
  { value: "efectivo", label: "Efectivo" },
  { value: "transferencia", label: "Transferencia" },
  { value: "terminal", label: "Terminal (tarjeta en el local)" },
] as const;

export function StaffQuoteBuilder({
  categories,
  generalTiers,
}: {
  categories: Category[];
  generalTiers: VolumeTier[];
}) {
  const router = useRouter();
  const { lines, pricedLines, addLine, removeLine, clear, totals } = useStaffQuote();
  const [activeSlug, setActiveSlug] = useState(categories[0]?.slug ?? "");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [initialStatus, setInitialStatus] = useState<"nueva" | "aceptada">("aceptada");
  const [markPaid, setMarkPaid] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"efectivo" | "transferencia" | "terminal">(
    "efectivo"
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const activeCategory = categories.find((c) => c.slug === activeSlug) ?? categories[0] ?? null;
  const phoneDigits = phone.replace(/\D/g, "");
  const canSubmit = pricedLines.length > 0 && name.trim().length > 0 && phoneDigits.length === 10;

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const result = await createStaffQuote({
        customerName: name.trim(),
        customerPhone: phoneDigits,
        customerEmail: email.trim() || undefined,
        initialStatus,
        lines: lines.map((line) => ({
          productId: line.productId,
          qty: line.qty,
          optionIds: line.selectedOptions.map((o) => o.optionId),
        })),
        markPaid,
        paymentMethod: markPaid ? paymentMethod : undefined,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      clear();
      router.push(`/admin/cotizaciones/${result.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (categories.length === 0) {
    return (
      <p className="rounded-[22px] border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Todavía no hay categorías activas en el catálogo.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-[24px] bg-deep p-6 text-deep-foreground shadow-sm sm:p-7">
        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-lime uppercase">
          Mostrador
        </span>
        <h1 className="font-heading text-2xl leading-tight font-extrabold sm:text-3xl">
          Crear propuesta
        </h1>
        <p className="mt-1 max-w-[56ch] text-sm text-deep-foreground/80">
          Arma la cotización igual que lo haría el cliente, con los datos y el estado que acuerdes en
          el local.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-4">
          <nav
            aria-label="Categorías"
            className="flex snap-x snap-proximity items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((cat) => {
              const isCurrent = cat.slug === activeSlug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveSlug(cat.slug)}
                  className={`inline-flex shrink-0 snap-start items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition ${
                    isCurrent
                      ? "border-brand bg-brand text-brand-foreground shadow-xs"
                      : "border-border bg-card text-muted-foreground hover:border-cyan/60 hover:bg-cyan-soft/45 hover:text-foreground"
                  }`}
                >
                  <CategoryIcon name={cat.icon} className={`size-3.5 ${isCurrent ? "text-lime" : "text-cyan"}`} />
                  {cat.name}
                </button>
              );
            })}
          </nav>

          {activeCategory && (
            <CategoryCatalog category={activeCategory} generalTiers={generalTiers} onAdd={addLine} />
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-[22px] border border-border bg-card p-5 shadow-2xs">
            <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-foreground">
              <ShoppingBag className="size-4 text-brand" /> Propuesta en curso
            </h2>

            {pricedLines.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border bg-soft/30 px-3.5 py-6 text-center text-xs text-muted-foreground">
                Agrega productos desde el catálogo de la izquierda.
              </p>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {pricedLines.map(({ line, lineTotal, discountPct }) => (
                  <li
                    key={line.id}
                    className="flex items-start gap-2.5 rounded-xl border border-border bg-background p-3"
                  >
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-xs font-bold text-foreground">{line.productName}</p>
                        {discountPct > 0 && (
                          <span className="rounded-full bg-lime/70 px-1.5 py-0.2 text-[10px] font-extrabold text-[#0f2419]">
                            -{discountPct}%
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {line.selectedOptions.length > 0 &&
                          `${line.selectedOptions.map((o) => o.option).join(", ")} · `}
                        {line.qty} {line.unit}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeLine(line.id)}
                        className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold text-muted-foreground transition hover:border-coral/40 hover:bg-coral-soft hover:text-coral-foreground"
                      >
                        <Trash2 className="size-3" /> Quitar
                      </button>
                    </div>
                    <span className="font-heading text-xs font-extrabold whitespace-nowrap text-foreground">
                      {money(lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 flex flex-col gap-1 border-t border-border pt-3 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-medium text-foreground">{money(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>IVA (16%)</span>
                <span className="font-medium text-foreground">{money(totals.iva)}</span>
              </div>
              <div className="flex justify-between font-heading text-lg font-extrabold">
                <span>Total</span>
                <span className="text-brand">{money(totals.total)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-[22px] border border-border bg-card p-5 shadow-2xs">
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

            <label className="flex flex-col gap-1 text-xs font-bold text-muted-foreground">
              Estado inicial
              <select
                value={initialStatus}
                onChange={(e) => setInitialStatus(e.target.value as "nueva" | "aceptada")}
                className="urdi-select h-10 rounded-xl border-2 border-border bg-background px-3 text-sm font-bold text-foreground outline-none focus:border-brand"
              >
                <option value="aceptada">Aceptada (ya se acordó en el local)</option>
                <option value="nueva">Nueva (queda por confirmar)</option>
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <input
                type="checkbox"
                checked={markPaid}
                onChange={(e) => setMarkPaid(e.target.checked)}
                className="size-4 rounded border-2 border-border accent-brand"
              />
              Marcar como pagada ahora
            </label>

            {markPaid && (
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)}
                className="urdi-select h-10 rounded-xl border-2 border-border bg-background px-3 text-sm font-bold text-foreground outline-none focus:border-brand"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            )}

            {error && (
              <p className="rounded-xl border border-coral/35 bg-coral-soft px-3 py-2 text-xs font-medium text-coral-foreground">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit || submitting}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand px-4 text-sm font-bold text-brand-foreground shadow-md shadow-brand/25 transition hover:bg-brand/90 hover:shadow-lg active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Guardando...
                </>
              ) : (
                <>
                  Crear propuesta <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
