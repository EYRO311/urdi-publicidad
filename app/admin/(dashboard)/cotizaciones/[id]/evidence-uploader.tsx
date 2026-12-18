"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";
import { addQuoteEvidence } from "./actions";

export function EvidenceUploader({ quoteId }: { quoteId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fileCount, setFileCount] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await addQuoteEvidence(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      formRef.current?.reset();
      setFileCount(0);
      router.refresh();
    });
  };

  return (
    <div className="rounded-[22px] border border-border bg-card p-5 shadow-2xs">
      <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-foreground">
        <Camera className="size-4 text-cyan" /> Evidencia de producción / entrega
      </h2>
      <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-2">
        <input type="hidden" name="quoteId" value={quoteId} />
        <label className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed border-border bg-background px-3 text-sm font-medium text-muted-foreground transition hover:border-brand">
          <Camera className="size-3.5 shrink-0" />
          <span className="truncate">
            {fileCount > 0 ? `${fileCount} archivo(s) seleccionado(s)` : "Fotos o PDF (puedes elegir varios)"}
          </span>
          <input
            type="file"
            name="files"
            multiple
            accept="image/jpeg,image/png,image/webp,application/pdf"
            disabled={isPending}
            className="hidden"
            onChange={(e) => setFileCount(e.currentTarget.files?.length ?? 0)}
          />
        </label>
        <input
          type="text"
          name="note"
          placeholder="Nota (opcional)"
          disabled={isPending}
          className="h-10 rounded-xl border-2 border-border bg-background px-3 text-sm font-medium text-foreground outline-none focus:border-brand"
        />
        <button
          type="submit"
          disabled={isPending}
          className="h-10 rounded-xl bg-brand text-sm font-bold text-brand-foreground transition hover:brightness-95 disabled:opacity-60"
        >
          Subir evidencia
        </button>
        {error && (
          <p className="rounded-lg bg-coral-soft px-2.5 py-1 text-xs font-medium text-coral-foreground">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
