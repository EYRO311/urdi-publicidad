import { Check } from "lucide-react";
import { QUOTE_STATUS_LABELS, QUOTE_STATUS_ORDER, type QuoteStatus } from "@/lib/quotes";

export function StatusTracker({ status }: { status: QuoteStatus }) {
  if (status === "rechazada") {
    return (
      <div className="rounded-2xl border border-coral/35 bg-coral-soft px-4 py-3 text-sm font-semibold text-coral-foreground">
        Esta cotización fue rechazada.
      </div>
    );
  }

  const currentIndex = QUOTE_STATUS_ORDER.indexOf(status);

  return (
    <ol className="flex flex-wrap gap-y-4 sm:flex-nowrap sm:gap-0">
      {QUOTE_STATUS_ORDER.map((step, index) => {
        const done = index < currentIndex;
        const active = index === currentIndex;
        return (
          <li key={step} className="flex min-w-[6.5rem] flex-1 flex-col items-center gap-1.5 text-center">
            <div className="flex w-full items-center">
              <div
                className={`mx-auto flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                  done || active
                    ? "border-brand bg-brand text-brand-foreground"
                    : "border-border bg-card text-muted-foreground"
                }`}
              >
                {done ? <Check className="size-3.5" /> : index + 1}
              </div>
              {index < QUOTE_STATUS_ORDER.length - 1 && (
                <div className={`hidden h-0.5 flex-1 sm:block ${done ? "bg-brand" : "bg-border"}`} />
              )}
            </div>
            <span
              className={`text-xs font-semibold ${active ? "text-brand" : done ? "text-foreground" : "text-muted-foreground"}`}
            >
              {QUOTE_STATUS_LABELS[step]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
