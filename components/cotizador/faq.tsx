import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { faq } from "@/lib/config";

export function Faq() {
  return (
    <section id="faq" className="py-12">
      <div className="mb-6">
        <div className="mb-2 text-[13px] font-bold tracking-[0.08em] text-primary uppercase">Dudas</div>
        <h2 className="font-heading text-[2rem] font-extrabold">Preguntas frecuentes</h2>
      </div>
      <Accordion className="max-w-[780px]">
        {faq.map((item, i) => (
          <AccordionItem key={item.question} value={`item-${i}`} className="rounded-2xl border border-border bg-card px-5 mb-2.5">
            <AccordionTrigger className="font-semibold">{item.question}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
