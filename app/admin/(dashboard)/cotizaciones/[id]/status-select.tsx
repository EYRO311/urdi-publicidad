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
    <div className="flex flex-col gap-1">
      <select
        value={status}
        disabled={isPending}
        onChange={(e) => handleChange(e.target.value)}
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm font-semibold disabled:opacity-60"
      >
        {QUOTE_STATUSES.map((s) => (
          <option key={s} value={s}>
            {QUOTE_STATUS_LABELS[s]}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
