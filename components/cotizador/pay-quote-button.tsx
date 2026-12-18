"use client";

import { useState, useTransition } from "react";
import { CreditCard } from "lucide-react";
import { createPaymentPreference } from "@/app/q/[token]/actions";

export function PayQuoteButton({ publicToken }: { publicToken: string }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleClick = () => {
    setError(null);
    startTransition(async () => {
      const result = await createPaymentPreference(publicToken);
      if (result.error || !result.initPoint) {
        setError(result.error ?? "No se pudo iniciar el pago.");
        return;
      }
      window.location.href = result.initPoint;
    });
  };

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-brand px-5 text-sm font-bold text-brand-foreground shadow-md transition hover:-translate-y-0.5 hover:brightness-95 disabled:opacity-60"
      >
        <CreditCard className="size-4.5" /> {isPending ? "Abriendo pago..." : "Pagar con tarjeta"}
      </button>
      {error && (
        <p className="rounded-lg bg-coral-soft px-2.5 py-1 text-xs font-medium text-coral-foreground">
          {error}
        </p>
      )}
    </div>
  );
}
