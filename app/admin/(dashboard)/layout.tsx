import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ExternalLink, LayoutGrid, LogOut, NotebookText } from "lucide-react";
import { getCurrentProfile } from "@/lib/auth";
import { siteConfig } from "@/lib/config";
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

  const initial = profile.full_name.trim().charAt(0).toUpperCase() || "U";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Franja superior en --deep con acento --lime, coherente con SiteHeader */}
      <div className="bg-deep px-4 py-2 text-xs text-deep-foreground">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <span>
            Panel de administración · <b className="text-lime">{siteConfig.name} Publicidad</b>
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-semibold text-lime transition hover:underline"
          >
            Ver tienda <ExternalLink className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* Header sticky con el isotipo y tipografía de Urdi */}
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-[66px] max-w-5xl items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-5">
            <Link
              href="/admin/catalogo"
              className="flex items-center gap-2.5 font-heading text-[21px] font-extrabold"
            >
              <span className="inline-block size-7 -rotate-8 rounded-[9px] bg-primary shadow-[4px_4px_0_var(--lime)]" />
              <span>{siteConfig.name}</span>
              <span className="hidden rounded-full bg-soft px-2.5 py-0.5 font-sans text-[11px] font-bold tracking-wide text-accent-foreground uppercase sm:inline-flex">
                Panel
              </span>
            </Link>

            <nav className="flex items-center gap-1.5 text-sm font-semibold">
              <Link
                href="/admin/catalogo"
                className="inline-flex items-center gap-1.5 rounded-full bg-soft px-3.5 py-1.5 text-accent-foreground transition hover:bg-primary/15"
              >
                <LayoutGrid className="size-4 text-primary" />
                Catálogo
              </Link>
              <Link
                href="/admin/cotizaciones"
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-muted-foreground transition hover:bg-soft hover:text-accent-foreground"
              >
                <NotebookText className="size-4" />
                Cotizaciones
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-2 rounded-full border border-border bg-card py-1 pr-3 pl-1.5 sm:flex">
              <span className="grid size-6 place-items-center rounded-full bg-deep font-heading text-xs font-bold text-lime">
                {initial}
              </span>
              <span className="max-w-[140px] truncate text-xs font-semibold text-foreground">
                {profile.full_name}
              </span>
            </div>

            <form action={signOut}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
              >
                <LogOut className="size-3.5" />
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-7 pb-16">{children}</main>
    </div>
  );
}
