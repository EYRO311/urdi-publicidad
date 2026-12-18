import { getCategories, getGeneralVolumeTiers } from "@/lib/catalog";
import { StaffQuoteProvider } from "@/components/cotizador/staff-quote-context";
import { StaffQuoteBuilder } from "./staff-quote-builder";

export default async function NuevaPropuestaPage() {
  const [categories, generalTiers] = await Promise.all([getCategories(), getGeneralVolumeTiers()]);

  return (
    <StaffQuoteProvider>
      <StaffQuoteBuilder categories={categories} generalTiers={generalTiers} />
    </StaffQuoteProvider>
  );
}
