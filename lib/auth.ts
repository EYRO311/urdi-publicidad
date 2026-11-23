import { createClient } from "@/lib/supabase/server";

export type StaffProfile = {
  id: string;
  full_name: string;
  role: "admin" | "empleado";
};

// Perfil del usuario autenticado del panel (null si no hay sesión o no tiene
// fila en profiles). Lo usan el layout de /admin y los server actions.
export async function getCurrentProfile(): Promise<StaffProfile | null> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", auth.user.id)
    .single();

  return (data as StaffProfile | null) ?? null;
}
