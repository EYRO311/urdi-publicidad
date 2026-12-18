import { SiteHeader } from "@/components/cotizador/site-header";
import { SiteFooter } from "@/components/cotizador/site-footer";
import { WhatsappFab } from "@/components/cotizador/whatsapp-fab";
import { LookupForm } from "./lookup-form";

export default function MisCotizacionesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 pt-9 pb-16">
        <h1 className="font-heading text-2xl font-extrabold">Mis cotizaciones</h1>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">
          Escribe el correo con el que hiciste tu cotización y te mandamos una liga para ver todas las
          que tienes con nosotros.
        </p>
        <div className="rounded-[24px] border border-border bg-card p-5 shadow-2xs">
          <LookupForm />
        </div>
      </main>
      <SiteFooter />
      <WhatsappFab />
    </>
  );
}
