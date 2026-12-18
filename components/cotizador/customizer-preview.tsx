"use client";

import { Sparkles } from "lucide-react";
import { getFontOption, inferMockupShape, type MockupShape } from "@/lib/customization";

type LogoScale = "sm" | "md" | "lg";

const LOGO_SIZE_CLASS: Record<LogoScale, string> = {
  sm: "max-h-12 max-w-[90px]",
  md: "max-h-20 max-w-[140px]",
  lg: "max-h-28 max-w-[190px]",
};

const BAND_LOGO_SIZE_CLASS: Record<LogoScale, string> = {
  sm: "h-6 w-auto",
  md: "h-8 w-auto",
  lg: "h-10 w-auto",
};

const SHAPE_LABELS: Record<MockupShape, string> = {
  stamp: "Vista previa · Sello",
  band: "Vista previa · Pulsera / Lanyard",
  sticker: "Vista previa · Sticker / Botón",
  embroidery: "Vista previa · Bordado",
  plaque: "Vista previa · Reconocimiento",
  card: "Vista previa · Diseño personalizado",
};

export function CustomizerPreview({
  categoryName,
  productName,
  text,
  subtext,
  fontId,
  colorHex,
  baseColorHex,
  logoPreviewUrl,
  logoScale = "md",
  selectedOptionLabels = [],
}: {
  categoryName: string;
  productName: string;
  text: string;
  subtext: string;
  fontId: string;
  colorHex: string;
  baseColorHex: string;
  logoPreviewUrl: string | null;
  logoScale?: LogoScale;
  selectedOptionLabels?: string[];
}) {
  const shape = inferMockupShape(categoryName, productName);
  const font = getFontOption(fontId);
  const displayText = text.trim() || "Tu marca aquí";
  const displaySubtext = subtext.trim();
  const isTransparentBase = baseColorHex === "transparent";
  const isRound =
    shape === "sticker" ||
    selectedOptionLabels.some((l) => /redond|circular|bot[oó]n/i.test(l));

  const fontStyle: React.CSSProperties = {
    fontFamily: font.cssVar,
    color: colorHex,
    textTransform: font.uppercase ? "uppercase" : undefined,
  };

  const surfaceStyle: React.CSSProperties = isTransparentBase
    ? {
        backgroundImage:
          "linear-gradient(135deg, rgba(255,255,255,0.72), rgba(230,246,253,0.45))",
        backdropFilter: "blur(6px)",
      }
    : {
        backgroundColor: baseColorHex,
      };

  return (
    <div className="flex flex-col overflow-hidden rounded-[24px] border-2 border-border bg-card shadow-sm">
      {/* Encabezado de la vista previa */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-soft/55 px-4 py-2.5 text-xs">
        <span className="inline-flex items-center gap-1.5 font-bold text-accent-foreground">
          <Sparkles className="size-3.5 text-brand" />
          {SHAPE_LABELS[shape]}
        </span>
        {selectedOptionLabels.length > 0 && (
          <span className="truncate font-semibold text-muted-foreground">
            {selectedOptionLabels.join(" · ")}
          </span>
        )}
      </div>

      {/* Escenario con cuadrícula sutil para resaltar acrílico / blanco / negro */}
      <div
        className="relative grid min-h-[260px] place-items-center overflow-hidden p-6 sm:min-h-[320px] sm:p-8"
        style={{
          backgroundImage:
            "radial-gradient(color-mix(in srgb, var(--foreground) 12%, transparent) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
          backgroundColor: "var(--background)",
        }}
      >
        {/* 1) Pulsera / Lanyard / Cinta */}
        {shape === "band" && (
          <div className="flex w-full max-w-md flex-col items-center gap-4">
            <div
              style={surfaceStyle}
              className="relative flex h-16 w-full items-center justify-around gap-4 overflow-hidden rounded-full border-2 border-black/10 px-6 shadow-lg sm:h-18"
            >
              {/* Detalle lateral tipo broche/costura */}
              <span
                aria-hidden
                className="absolute inset-y-2 left-3 w-1 rounded-full border-r border-dashed border-black/20"
              />
              <span
                aria-hidden
                className="absolute inset-y-2 right-3 w-1 rounded-full border-l border-dashed border-black/20"
              />
              {[0, 1].map((rep) => (
                <div key={rep} className="flex items-center gap-2.5">
                  {logoPreviewUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logoPreviewUrl}
                      alt="Logo en vista previa"
                      className={`object-contain ${BAND_LOGO_SIZE_CLASS[logoScale]}`}
                    />
                  )}
                  <div className="flex flex-col leading-tight">
                    <span
                      style={fontStyle}
                      className="text-base font-bold tracking-wide whitespace-nowrap sm:text-lg"
                    >
                      {displayText}
                    </span>
                    {displaySubtext && (
                      <span
                        style={{ color: colorHex }}
                        className="text-[10px] font-semibold opacity-80 whitespace-nowrap"
                      >
                        {displaySubtext}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <span className="rounded-full bg-card/90 px-3 py-1 text-[11px] font-semibold text-muted-foreground ring-1 ring-border">
              Impresión continua sobre la cinta o pulsera
            </span>
          </div>
        )}

        {/* 2) Sello */}
        {shape === "stamp" && (
          <div
            style={surfaceStyle}
            className={`relative flex flex-col items-center justify-center gap-2 border-2 border-black/10 p-6 shadow-lg transition-all ${
              isRound
                ? "size-56 rounded-full sm:size-62"
                : "min-h-[170px] w-full max-w-[330px] rounded-2xl"
            }`}
          >
            <div
              style={{ borderColor: colorHex }}
              className={`flex size-full flex-col items-center justify-center gap-1.5 border-[3px] border-double px-5 py-4 text-center ${
                isRound ? "rounded-full" : "rounded-xl"
              }`}
            >
              {logoPreviewUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoPreviewUrl}
                  alt="Logo en sello"
                  className={`object-contain ${LOGO_SIZE_CLASS[logoScale]}`}
                />
              )}
              <p
                style={fontStyle}
                className="max-w-full break-words text-2xl leading-tight font-bold sm:text-[1.7rem]"
              >
                {displayText}
              </p>
              {displaySubtext && (
                <p
                  style={{ color: colorHex, fontFamily: font.cssVar }}
                  className="max-w-full break-words text-xs font-semibold opacity-85"
                >
                  {displaySubtext}
                </p>
              )}
            </div>
          </div>
        )}

        {/* 3) Sticker / Botón publicitario */}
        {shape === "sticker" && (
          <div
            className={`relative flex items-center justify-center bg-white p-2.5 shadow-xl ring-1 ring-black/10 transition-all ${
              isRound ? "size-56 rounded-full sm:size-62" : "min-h-[190px] w-full max-w-[300px] rounded-[28px]"
            }`}
          >
            <div
              style={surfaceStyle}
              className={`relative flex size-full flex-col items-center justify-center gap-2 overflow-hidden p-5 text-center ${
                isRound ? "rounded-full" : "rounded-[22px]"
              }`}
            >
              {/* Brillo tipo vinil / botón */}
              <div
                aria-hidden
                className="pointer-events-none absolute -top-10 -left-10 size-36 rounded-full bg-white/25 blur-xl"
              />
              {logoPreviewUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoPreviewUrl}
                  alt="Logo en sticker o botón"
                  className={`relative z-10 object-contain ${LOGO_SIZE_CLASS[logoScale]}`}
                />
              )}
              <p
                style={fontStyle}
                className="relative z-10 max-w-full break-words text-2xl leading-tight font-bold"
              >
                {displayText}
              </p>
              {displaySubtext && (
                <p
                  style={{ color: colorHex, fontFamily: font.cssVar }}
                  className="relative z-10 max-w-full break-words text-xs font-semibold opacity-85"
                >
                  {displaySubtext}
                </p>
              )}
            </div>
          </div>
        )}

        {/* 4) Bordado / Parche / Gorra */}
        {shape === "embroidery" && (
          <div
            style={surfaceStyle}
            className="relative flex min-h-[190px] w-full max-w-[320px] flex-col items-center justify-center rounded-[28px] border-2 border-black/15 p-3 shadow-xl"
          >
            <div
              style={{ borderColor: colorHex }}
              className="flex size-full min-h-[164px] flex-col items-center justify-center gap-2 rounded-[20px] border-2 border-dashed px-5 py-4 text-center"
            >
              {logoPreviewUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoPreviewUrl}
                  alt="Logo bordado"
                  className={`object-contain drop-shadow-xs ${LOGO_SIZE_CLASS[logoScale]}`}
                />
              )}
              <p
                style={fontStyle}
                className="max-w-full break-words text-2xl leading-tight font-bold tracking-wide drop-shadow-[0_1px_0_rgba(0,0,0,0.18)]"
              >
                {displayText}
              </p>
              {displaySubtext && (
                <p
                  style={{ color: colorHex, fontFamily: font.cssVar }}
                  className="max-w-full break-words text-xs font-semibold opacity-90"
                >
                  {displaySubtext}
                </p>
              )}
            </div>
          </div>
        )}

        {/* 5) Reconocimiento / Placa / Diploma */}
        {shape === "plaque" && (
          <div
            style={surfaceStyle}
            className="relative flex min-h-[210px] w-full max-w-[320px] flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-black/15 p-6 text-center shadow-xl"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/25 to-transparent"
            />
            <div
              style={{ borderColor: colorHex }}
              className="relative z-10 flex size-full flex-col items-center justify-center gap-2 rounded-xl border px-5 py-5"
            >
              {logoPreviewUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoPreviewUrl}
                  alt="Logo en reconocimiento"
                  className={`object-contain ${LOGO_SIZE_CLASS[logoScale]}`}
                />
              )}
              <span
                style={{ color: colorHex }}
                className="text-[10px] font-bold tracking-[0.2em] uppercase opacity-75"
              >
                Reconocimiento
              </span>
              <p
                style={fontStyle}
                className="max-w-full break-words text-2xl leading-tight font-bold"
              >
                {displayText}
              </p>
              {displaySubtext && (
                <p
                  style={{ color: colorHex, fontFamily: font.cssVar }}
                  className="max-w-full break-words text-xs font-medium opacity-85"
                >
                  {displaySubtext}
                </p>
              )}
            </div>
          </div>
        )}

        {/* 6) General */}
        {shape === "card" && (
          <div
            style={surfaceStyle}
            className="flex min-h-[190px] w-full max-w-[320px] flex-col items-center justify-center gap-2 rounded-[24px] border-2 border-black/10 p-6 text-center shadow-lg"
          >
            {logoPreviewUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoPreviewUrl}
                alt="Logo personalizado"
                className={`object-contain ${LOGO_SIZE_CLASS[logoScale]}`}
              />
            )}
            <p
              style={fontStyle}
              className="max-w-full break-words text-2xl leading-tight font-bold"
            >
              {displayText}
            </p>
            {displaySubtext && (
              <p
                style={{ color: colorHex, fontFamily: font.cssVar }}
                className="max-w-full break-words text-xs font-semibold opacity-85"
              >
                {displaySubtext}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Pie de referencia del boceto digital */}
      <div className="border-t border-border bg-card px-4 py-2.5 text-center text-[11px] font-medium text-muted-foreground">
        Vista previa referencial de <strong className="text-foreground">{productName}</strong> · Te
        enviamos tu boceto digital profesional antes de producir.
      </div>
    </div>
  );
}
