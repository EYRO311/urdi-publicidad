import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Cliente con service_role: solo para el servidor. Se usa donde RLS no deja
// pasar al anon (crear una cotización como visitante, leer una cotización por
// public_token) — nunca se importa desde código de cliente (CLAUDE.md §2 y §4).
export function createServiceClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      db: { schema: "urdi" },
      auth: { autoRefreshToken: false, persistSession: false },
    }
  );
}
