import { howItWorks } from "@/lib/config";

export function HowItWorks() {
  return (
    <section id="como" className="py-12">
      <div className="mb-6">
        <div className="mb-2 text-[13px] font-bold tracking-[0.08em] text-primary uppercase">Así de fácil</div>
        <h2 className="font-heading text-[2rem] font-extrabold">Cómo funciona</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {howItWorks.map((step, i) => (
          <div key={step.title} className="rounded-[22px] border border-border bg-card p-5.5">
            <div className="mb-3.5 grid size-9 place-items-center rounded-xl bg-soft font-heading font-extrabold text-primary">
              {i + 1}
            </div>
            <h3 className="mb-1 text-lg font-bold">{step.title}</h3>
            <p className="text-sm text-muted-foreground">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
