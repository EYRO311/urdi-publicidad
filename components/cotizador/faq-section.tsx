import { ChevronDown, HelpCircle } from "lucide-react";
import { faq } from "@/lib/config";
import { SectionWaveDivider } from "./wave-divider";

export function FaqSection() {
  return (
    <section id="preguntas" className="py-10 sm:py-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-soft px-3 py-0.5 text-[11px] font-bold tracking-wide text-accent-foreground uppercase">
            <HelpCircle className="size-3.5 text-brand" /> Resolvemos tus dudas
          </span>
          <h2 className="font-heading text-[1.8rem] leading-tight font-extrabold sm:text-[2.15rem]">
            Preguntas frecuentes
          </h2>
        </div>
        <p className="max-w-[40ch] text-sm text-muted-foreground">
          Mínimos, tiempos de entrega, diseño y formas de pago explicados con claridad.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {faq.map((item) => (
          <details
            key={item.question}
            className="group rounded-2xl border border-border bg-card p-5 shadow-2xs transition hover:border-brand/40 open:border-brand/45 open:shadow-sm"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-heading text-base font-bold text-foreground [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-soft text-deep transition group-open:rotate-180 group-open:bg-[#102414] group-open:text-lime">
                <ChevronDown className="size-4" />
              </span>
            </summary>
            <p className="mt-3 border-t border-border/70 pt-3 text-sm leading-relaxed text-muted-foreground">
              {item.answer}
            </p>
          </details>
        ))}
      </div>

      <SectionWaveDivider accent="var(--brand)" className="mt-8 sm:mt-10" />
    </section>
  );
}
