"use client";

import { useState } from "react";
import Image from "next/image";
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
        <div className="w-full max-w-sm overflow-hidden rounded-[26px] border border-border bg-card shadow-lg">
          <div className="bg-deep px-6 py-6 text-deep-foreground">
            <Image
              src="/logo-urdi.png"
              alt={`${siteConfig.name} Publicidad`}
              width={140}
              height={78}
              priority
              className="mb-3 h-12 w-auto object-contain"
            />
            <h1 className="font-heading text-xl font-extrabold">Panel administrativo</h1>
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
              <p className="rounded-xl border border-coral/35 bg-coral-soft px-3 py-2 text-sm font-medium text-coral-foreground">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-brand px-4 font-bold text-brand-foreground shadow-md shadow-brand/25 transition hover:bg-brand/90 hover:shadow-lg active:scale-[0.98] disabled:opacity-50"
            >
              <Lock className="size-4" />
              {loading ? "Entrando..." : "Entrar al panel"}
            </button>
          </form>
        </div>

        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-bold text-accent-foreground transition hover:border-brand hover:bg-soft"
        >
          <ArrowLeft className="size-4" /> Volver al cotizador público
        </Link>
      </main>
    </div>
  );
}
