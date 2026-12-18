import { ExternalLink, Wand2 } from "lucide-react";
import { hasCustomizationContent, type ProductCustomization } from "@/lib/customization";
import { customDesignUrl } from "@/lib/storage";

export function QuoteCustomizationDetails({
  customization,
  compact = false,
}: {
  customization: ProductCustomization | null | undefined;
  compact?: boolean;
}) {
  if (!customization || !hasCustomizationContent(customization)) return null;

  const logoUrl = customDesignUrl(customization.logoPath);

  return (
    <div
      className={`mt-2 rounded-xl border border-cyan/30 bg-cyan-soft/40 ${
        compact ? "p-2.5 text-[11px]" : "p-3 text-xs"
      }`}
    >
      <div className="mb-1.5 flex flex-wrap items-center gap-1.5 font-bold text-cyan-foreground">
        <Wand2 className="size-3" />
        <span>Personalizado</span>
        {customization.fontLabel && (
          <span className="rounded-full bg-card px-2 py-0.5 text-[10px] font-semibold text-foreground ring-1 ring-border">
            Fuente: {customization.fontLabel}
          </span>
        )}
        {customization.colorName && (
          <span className="inline-flex items-center gap-1 rounded-full bg-card px-2 py-0.5 text-[10px] font-semibold text-foreground ring-1 ring-border">
            {customization.colorHex && (
              <span
                style={{ backgroundColor: customization.colorHex }}
                className="inline-block size-2.5 rounded-full border border-black/20"
              />
            )}
            {customization.colorName}
          </span>
        )}
        {customization.baseColorName && (
          <span className="rounded-full bg-card px-2 py-0.5 text-[10px] font-semibold text-muted-foreground ring-1 ring-border">
            Base: {customization.baseColorName}
          </span>
        )}
      </div>

      <div className="flex items-start gap-2.5">
        {logoUrl && (
          <a
            href={logoUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Abrir logo en tamaño completo"
            className="group relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-white p-1 transition hover:border-cyan"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoUrl}
              alt={customization.logoName || "Logo del cliente"}
              className="size-full object-contain"
            />
          </a>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-foreground">
          {customization.text && (
            <p className="truncate font-semibold">
              Texto: &ldquo;{customization.text}&rdquo;
              {customization.subtext ? ` · ${customization.subtext}` : ""}
            </p>
          )}
          {!customization.text && customization.subtext && (
            <p className="truncate font-semibold">{customization.subtext}</p>
          )}
          {customization.notes && (
            <p className="text-muted-foreground">Nota: {customization.notes}</p>
          )}
          {logoUrl && (
            <a
              href={logoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 inline-flex w-fit items-center gap-1 font-bold text-cyan-foreground hover:underline"
            >
              Ver / descargar logo ({customization.logoName || "archivo"}){" "}
              <ExternalLink className="size-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
