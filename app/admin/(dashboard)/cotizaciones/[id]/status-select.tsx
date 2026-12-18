"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { QUOTE_STATUS_LABELS, QUOTE_STATUSES, type QuoteStatus } from "@/lib/quotes";
import { updateQuoteStatus } from "./actions";

export function StatusSelect({ quoteId, status }: { quoteId: string; status: QuoteStatus }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleChange = (next: string) => {
    setError(null);
    startTransition(async () => {
      const result = await updateQuoteStatus(quoteId, next);
      if (result.error) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-1.5">
      <select
        value={status}
        disabled={isPending}
        onChange={(e) => handleChange(e.target.value)}
        aria-label="Estado de la cotización"
        className="urdi-select h-10 w-full rounded-xl border-2 border-border bg-background px-3 text-sm font-bold text-foreground transition outline-none focus:border-brand focus:ring-3 focus:ring-brand/20 disabled:opacity-60"
      >
        {QUOTE_STATUSES.map((s) => (
          <option key={s} value={s}>
            {QUOTE_STATUS_LABELS[s]}
          </option>
        ))}
      </select>
      {error && (
        <p className="rounded-lg bg-coral-soft px-2.5 py-1 text-xs font-medium text-coral-foreground">
          {error}
        </p>
      )}
    </div>
  );
}
