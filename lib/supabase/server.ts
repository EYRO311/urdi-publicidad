import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Cliente para Server Components / Route Handlers, usando la anon key.
// Respeta RLS: solo puede leer catálogo activo (ver supabase/migrations/0001_init.sql).
// db.schema: "urdi" porque este proyecto de Supabase es compartido con otras
// apps que ya usan "profiles"/"categories"/"products" en el schema public.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      db: { schema: "urdi" },
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // se llama desde un Server Component sin permiso de escritura;
            // el middleware ya refresca la sesión, se puede ignorar aquí.
          }
        },
      },
    }
  );
}
