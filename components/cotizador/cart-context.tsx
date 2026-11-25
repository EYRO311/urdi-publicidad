"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { priceLine, quoteTotals } from "@/lib/pricing";
import type { CartLine } from "@/lib/types";

const STORAGE_KEY = "urdi:cotizacion";

type CartContextValue = {
  lines: CartLine[];
  count: number;
  addLine: (line: Omit<CartLine, "id">) => void;
  removeLine: (id: string) => void;
  clear: () => void;
  pricedLines: Array<{ line: CartLine; unitPrice: number; discountPct: number; lineTotal: number }>;
  totals: { subtotal: number; iva: number; total: number };
};

const CartContext = createContext<CartContextValue | null>(null);

function readFromStorage(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeToStorage(lines: CartLine[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // localStorage puede fallar (modo privado, cuota llena); la cotización
    // sigue funcionando en memoria para la sesión actual.
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  // El carrito vive en localStorage, que no existe en el servidor: este valor
  // siempre difiere entre el render del servidor y el del cliente. Se lee de
  // una vez en el lazy initializer (sin efecto) y los consumidores que lo
  // muestran marcan `suppressHydrationWarning` (p. ej. el contador del
  // header), que es el escape hatch de React para este caso exacto.
  const [lines, setLines] = useState<CartLine[]>(() =>
    typeof window === "undefined" ? [] : readFromStorage()
  );

  useEffect(() => {
    writeToStorage(lines);
  }, [lines]);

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

  const value: CartContextValue = {
    lines,
    count: lines.length,
    addLine,
    removeLine,
    clear,
    pricedLines,
    totals,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
}
