import { createBrowserClient } from "@supabase/ssr";

// Cliente para Client Components. Solo anon key, nunca service_role aquí.
// db.schema: "urdi" porque este proyecto de Supabase es compartido con otras
// apps que ya usan "profiles"/"categories"/"products" en el schema public
// (ver supabase/migrations/0001_init.sql). auth.* no se ve afectado por esto,
// solo las consultas .from().
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { db: { schema: "urdi" } }
  );
}
