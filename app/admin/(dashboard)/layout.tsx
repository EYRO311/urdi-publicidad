import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { signOut } from "@/app/admin/actions";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Supabase Auth lee Date.now() internamente al validar la sesión; sin esto
  // Next (Cache Components) lo marca como IO no determinista al prerenderizar.
  await connection();
  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center justify-between border-b border-border bg-surface px-4 py-3">
        <div className="flex items-center gap-4">
          <Link href="/admin/catalogo" className="font-heading text-base font-semibold">
            Urdi · Panel
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            <Link href="/admin/catalogo" className="text-muted-foreground hover:text-foreground">
              Catálogo
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">{profile.full_name}</span>
          <form action={signOut}>
            <Button type="submit" variant="outline" size="sm">
              Salir
            </Button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
