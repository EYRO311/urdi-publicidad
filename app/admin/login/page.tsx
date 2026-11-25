"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/lib/config";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError("Correo o contraseña incorrectos.");
      setLoading(false);
      return;
    }

    router.push("/admin/catalogo");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="bg-deep px-4 py-2 text-center text-xs text-deep-foreground">
        Acceso exclusivo para el equipo de <b className="text-lime">{siteConfig.name} Publicidad</b>
      </div>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm overflow-hidden rounded-[24px] border border-border bg-card shadow-lg">
          <div className="bg-deep px-6 py-6 text-deep-foreground">
            <div className="mb-3 flex items-center gap-2.5 font-heading text-2xl font-extrabold">
              <span className="inline-block size-7 -rotate-8 rounded-[9px] bg-primary shadow-[4px_4px_0_var(--lime)]" />
              {siteConfig.name}
            </div>
            <h1 className="font-heading text-xl font-bold">Panel de catálogo</h1>
            <p className="mt-1 text-sm text-deep-foreground/75">
              Inicia sesión con tu correo de administrador o empleado.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-semibold text-foreground">
                Correo
              </label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="nombre@urdi.mx"
                className="h-10 rounded-xl bg-background"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-sm font-semibold text-foreground">
                Contraseña
              </label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                className="h-10 rounded-xl bg-background"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 font-semibold text-primary-foreground shadow-md shadow-primary/25 transition hover:bg-primary/90 disabled:opacity-50"
            >
              <Lock className="size-4" />
              {loading ? "Entrando..." : "Entrar al panel"}
            </button>
          </form>
        </div>

        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-foreground hover:underline"
        >
          <ArrowLeft className="size-4" /> Volver al cotizador público
        </Link>
      </main>
    </div>
  );
}
