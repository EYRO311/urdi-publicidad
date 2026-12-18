import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { faq } from "@/lib/config";

export function Faq() {
  return (
    <section id="faq" className="py-12">
      <div className="mb-6">
        <span className="mb-2 inline-flex rounded-full bg-soft px-3 py-1 text-xs font-bold tracking-wide text-accent-foreground uppercase">
          Dudas frecuentes
        </span>
        <h2 className="font-heading text-[2rem] font-extrabold">Preguntas frecuentes</h2>
      </div>
      <Accordion className="max-w-[780px] gap-2.5">
        {faq.map((item, i) => (
          <AccordionItem
            key={item.question}
            value={`item-${i}`}
            className="rounded-2xl border-2 border-border bg-card px-5 py-1 transition hover:border-cyan/60 data-[open]:border-brand/55 data-[open]:bg-soft/35"
          >
            <AccordionTrigger className="py-3.5 text-base font-bold text-foreground hover:text-brand hover:no-underline">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
              {item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
