"use client";

import { useState, useTransition } from "react";
import { Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { requestQuoteLookupLink } from "./actions";

export function LookupForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await requestQuoteLookupLink(email);
      if (result.error) {
        setError(result.error);
        return;
      }
      setSent(true);
    });
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-brand/35 bg-soft px-4 py-3 text-sm font-semibold text-accent-foreground">
        Si ese correo tiene cotizaciones, te enviamos una liga para verlas. Revisa tu bandeja de entrada.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-semibold text-foreground">
          Correo con el que cotizaste
        </label>
        <Input
          id="email"
          type="email"
          required
          placeholder="tu@correo.com"
          className="h-11 rounded-xl bg-background"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      {error && (
        <p className="rounded-lg bg-coral-soft px-2.5 py-1 text-xs font-medium text-coral-foreground">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={isPending}
        className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-brand text-sm font-bold text-brand-foreground shadow-md transition hover:brightness-95 disabled:opacity-60"
      >
        <Mail className="size-4" /> {isPending ? "Enviando..." : "Enviarme la liga"}
      </button>
    </form>
  );
}
