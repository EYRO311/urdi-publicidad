"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { priceLine, quoteTotals } from "@/lib/pricing";
import type { CartLine } from "@/lib/types";

// Misma forma que CartContext (components/cotizador/cart-context.tsx), pero
// en memoria: la propuesta de mostrador se arma y se envía en una sola
// sesión del empleado, sin persistir en localStorage (eso mezclaría el
// carrito del cliente del sitio público con el del mostrador, en el mismo
// navegador del negocio).
type StaffQuoteContextValue = {
  lines: CartLine[];
  count: number;
  addLine: (line: Omit<CartLine, "id">) => void;
  removeLine: (id: string) => void;
  clear: () => void;
  pricedLines: Array<{ line: CartLine; unitPrice: number; discountPct: number; lineTotal: number }>;
  totals: { subtotal: number; iva: number; total: number };
};

const StaffQuoteContext = createContext<StaffQuoteContextValue | null>(null);

export function StaffQuoteProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);

  const addLine = useCallback((line: Omit<CartLine, "id">) => {
    const id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
    setLines((prev) => [...prev, { ...line, id }]);
  }, []);

  const removeLine = useCallback((id: string) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const pricedLines = useMemo(
    () =>
      lines.map((line) => {
        const priced = priceLine({
          basePrice: line.basePrice,
          minQty: line.minQty,
          qty: line.qty,
          selectedOptions: line.selectedOptions,
          productTiers: line.productTiers,
          generalTiers: line.generalTiers,
        });
        return { line, ...priced };
      }),
    [lines]
  );

  const totals = useMemo(() => quoteTotals(pricedLines.map((p) => p.lineTotal)), [pricedLines]);

  const value: StaffQuoteContextValue = {
    lines,
    count: lines.length,
    addLine,
    removeLine,
    clear,
    pricedLines,
    totals,
  };

  return <StaffQuoteContext.Provider value={value}>{children}</StaffQuoteContext.Provider>;
}

export function useStaffQuote() {
  const ctx = useContext(StaffQuoteContext);
  if (!ctx) throw new Error("useStaffQuote debe usarse dentro de <StaffQuoteProvider>");
  return ctx;
}
