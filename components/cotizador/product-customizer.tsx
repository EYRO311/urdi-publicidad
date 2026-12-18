"use client";

import { useMemo, useRef, useState } from "react";
import {
  Check,
  ImagePlus,
  Loader2,
  Minus,
  Palette,
  Plus,
  ShoppingBag,
  Trash2,
  Type,
  Wand2,
} from "lucide-react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "./cart-context";
import { CustomizerPreview } from "./customizer-preview";
import { money } from "@/lib/format";
import { priceLine } from "@/lib/pricing";
import {
  BASE_COLOR_SWATCHES,
  CUSTOM_FONTS,
  INK_COLOR_SWATCHES,
  getFontOption,
  type ProductCustomization,
} from "@/lib/customization";
import { uploadCustomDesign } from "@/app/cotizacion/actions";
import type { CartLine, Product, VolumeTier } from "@/lib/types";

type LogoScale = "sm" | "md" | "lg";

export function ProductCustomizer({
  product,
  categoryName,
  generalTiers,
  initialSelectedOptions,
  initialQty,
  onAdd,
  onAdded,
}: {
  product: Product;
  categoryName: string;
  generalTiers: VolumeTier[];
  initialSelectedOptions?: Record<string, string>;
  initialQty?: number;
  onAdd?: (line: Omit<CartLine, "id">) => void;
  onAdded?: () => void;
}) {
  const { addLine } = useCart();
  const commitLine = onAdd ?? addLine;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selected, setSelected] = useState<Record<string, string>>(
    () =>
      initialSelectedOptions ??
      Object.fromEntries(
        product.option_groups.map((g) => [g.id, g.options[0]?.id]).filter(([, id]) => id)
      )
  );
  const [qty, setQty] = useState(() => Math.max(product.min_qty, initialQty ?? Math.max(product.min_qty, 10)));

  // Campos de personalización en vivo
  const [text, setText] = useState("");
  const [subtext, setSubtext] = useState("");
  const [fontId, setFontId] = useState<string>(CUSTOM_FONTS[0].id);
  const [inkColor, setInkColor] = useState<(typeof INK_COLOR_SWATCHES)[number]>(
    INK_COLOR_SWATCHES[0]
  );
  const [baseColor, setBaseColor] = useState<(typeof BASE_COLOR_SWATCHES)[number]>(
    BASE_COLOR_SWATCHES[0]
  );
  const [notes, setNotes] = useState("");

  // Logo / imagen subida por el cliente
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const [logoPath, setLogoPath] = useState<string | null>(null);
  const [logoName, setLogoName] = useState<string | null>(null);
  const [logoScale, setLogoScale] = useState<LogoScale>("md");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  const effectiveTiers = useMemo(
    () =>
      [...(product.volume_tiers.length > 0 ? product.volume_tiers : generalTiers)].sort(
        (a, b) => a.min_qty - b.min_qty
      ),
    [product.volume_tiers, generalTiers]
  );

  const qtyPresets = useMemo(() => {
    const baseQty = Math.max(product.min_qty, 1);
    const items: Array<{ qty: number; discountPct: number }> = [{ qty: baseQty, discountPct: 0 }];
    for (const tier of effectiveTiers) {
      if (tier.min_qty > baseQty && items.length < 4) {
        items.push({ qty: tier.min_qty, discountPct: tier.discount_pct });
      }
    }
    return items.length > 1 ? items : [];
  }, [product.min_qty, effectiveTiers]);

  const selectedOptionObjects = useMemo(
    () =>
      product.option_groups
        .map((g) => {
          const opt = g.options.find((o) => o.id === selected[g.id]);
          if (!opt) return null;
          return { optionId: opt.id, group: g.name, option: opt.name, price_delta: opt.price_delta };
        })
        .filter(
          (o): o is { optionId: string; group: string; option: string; price_delta: number } =>
            o !== null
        ),
    [product, selected]
  );

  const priced = useMemo(() => {
    const safeQty = Math.max(product.min_qty, qty);
    return priceLine({
      basePrice: product.base_price,
      minQty: product.min_qty,
      qty: safeQty,
      selectedOptions: selectedOptionObjects,
      productTiers: product.volume_tiers,
      generalTiers,
    });
  }, [product, qty, selectedOptionObjects, generalTiers]);

  const effectiveUnitPrice =
    priced.discountPct > 0
      ? Math.round(priced.unitPrice * (1 - priced.discountPct / 100) * 100) / 100
      : priced.unitPrice;

  async function handleLogoSelect(file: File | undefined) {
    if (!file) return;
    setUploadError(null);

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("El archivo debe pesar menos de 5 MB.");
      return;
    }

    const localUrl = URL.createObjectURL(file);
    setLogoPreviewUrl(localUrl);
    setLogoName(file.name);
    setUploadingLogo(true);

    const formData = new FormData();
    formData.set("file", file);
    const result = await uploadCustomDesign(formData);
    setUploadingLogo(false);

    if (!result.ok) {
      setUploadError(result.error);
      setLogoPath(null);
      return;
    }

    setLogoPath(result.path);
    setLogoPreviewUrl(result.url);
    setLogoName(result.name);
  }

  function handleClearLogo() {
    setLogoPreviewUrl(null);
    setLogoPath(null);
    setLogoName(null);
    setUploadError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleAddToQuote() {
    const font = getFontOption(fontId);
    const customization: ProductCustomization = {
      text: text.trim() || undefined,
      subtext: subtext.trim() || undefined,
      fontId: font.id,
      fontLabel: font.label,
      colorHex: inkColor.hex,
      colorName: inkColor.name,
      baseColorHex: baseColor.hex,
      baseColorName: baseColor.name,
      logoPath: logoPath ?? undefined,
      logoName: logoName ?? undefined,
      notes: notes.trim() || undefined,
    };

    commitLine({
      productId: product.id,
      categoryName,
      productName: product.name,
      unit: product.unit,
      basePrice: product.base_price,
      minQty: product.min_qty,
      selectedOptions: selectedOptionObjects,
      qty: Math.max(product.min_qty, qty),
      productTiers: product.volume_tiers,
      generalTiers,
      customization,
    });

    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
      onAdded?.();
    }, 900);
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.02fr_0.98fr]">
      {/* Columna izquierda: Vista previa en vivo fija en escritorio */}
      <div className="flex flex-col gap-3 lg:sticky lg:top-24">
        <CustomizerPreview
          categoryName={categoryName}
          productName={product.name}
          text={text}
          subtext={subtext}
          fontId={fontId}
          colorHex={inkColor.hex}
          baseColorHex={baseColor.hex}
          logoPreviewUrl={logoPreviewUrl}
          logoScale={logoScale}
          selectedOptionLabels={selectedOptionObjects.map((o) => o.option)}
        />

        {/* Resumen en vivo de precio */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-2xs">
          <div>
            <p className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
              Total estimado ({Math.max(product.min_qty, qty)} {product.unit})
            </p>
            <div className="flex items-baseline gap-2">
              <span className="font-heading text-2xl font-extrabold text-brand">
                {money(priced.lineTotal)}
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                ({money(effectiveUnitPrice)} / {product.unit})
              </span>
            </div>
          </div>
          {priced.discountPct > 0 && (
            <span className="rounded-full bg-coral px-3 py-1 text-xs font-extrabold text-white">
              -{priced.discountPct}% mayoreo
            </span>
          )}
        </div>
      </div>

      {/* Columna derecha: Controles paso a paso */}
      <div className="flex flex-col gap-5 rounded-[24px] border border-border bg-card p-5 shadow-2xs sm:p-6">
        {/* 1. Texto y logo */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-foreground">
            <span className="grid size-6 place-items-center rounded-lg bg-soft text-brand">
              <Type className="size-3.5" />
            </span>
            1. Tu texto y logo
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="custom-main-text" className="text-xs font-semibold text-muted-foreground">
                Texto principal
              </label>
              <Input
                id="custom-main-text"
                value={text}
                maxLength={60}
                onChange={(e) => setText(e.target.value)}
                placeholder="Ej. Café Nube, Tu nombre..."
                className="h-10 rounded-xl bg-background font-medium"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="custom-subtext" className="text-xs font-semibold text-muted-foreground">
                Segunda línea (opcional)
              </label>
              <Input
                id="custom-subtext"
                value={subtext}
                maxLength={80}
                onChange={(e) => setSubtext(e.target.value)}
                placeholder="Ej. @tumarca · 55 1234 5678"
                className="h-10 rounded-xl bg-background"
              />
            </div>
          </div>

          {/* Carga de logo o archivo del cliente */}
          <div className="rounded-2xl border border-dashed border-cyan/50 bg-cyan-soft/35 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-card text-cyan shadow-2xs ring-1 ring-cyan/25">
                  {uploadingLogo ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ImagePlus className="size-4" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-foreground">
                    {logoName ? logoName : "¿Ya tienes tu logo o diseño?"}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {uploadingLogo
                      ? "Subiendo imagen..."
                      : "PNG, JPG, WEBP o SVG (máx. 5 MB)"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={uploadingLogo}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-8.5 items-center gap-1.5 rounded-full bg-cyan px-3.5 text-xs font-bold text-white shadow-xs transition hover:bg-cyan/90 active:scale-[0.98] disabled:opacity-50"
                >
                  {logoPreviewUrl ? "Cambiar logo" : "Subir logo"}
                </button>
                {logoPreviewUrl && (
                  <button
                    type="button"
                    onClick={handleClearLogo}
                    aria-label="Quitar logo"
                    className="grid size-8.5 place-items-center rounded-full border border-coral/35 bg-coral-soft text-coral-foreground transition hover:bg-coral hover:text-white"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
            </div>

            {logoPreviewUrl && (
              <div className="mt-2.5 flex items-center gap-2 border-t border-cyan/20 pt-2.5 text-[11px]">
                <span className="font-bold text-muted-foreground">Tamaño del logo:</span>
                {(
                  [
                    { id: "sm", label: "Chico" },
                    { id: "md", label: "Mediano" },
                    { id: "lg", label: "Grande" },
                  ] as const
                ).map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    aria-pressed={logoScale === sz.id}
                    onClick={() => setLogoScale(sz.id)}
                    className={`rounded-full px-2.5 py-0.5 font-bold transition ${
                      logoScale === sz.id
                        ? "bg-deep text-lime"
                        : "bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
              onChange={(e) => handleLogoSelect(e.target.files?.[0])}
            />

            {uploadError && (
              <p className="mt-2 text-xs font-semibold text-coral-foreground">{uploadError}</p>
            )}
          </div>
        </div>

        {/* 2. Tipografía */}
        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <span className="text-xs font-extrabold tracking-wide text-muted-foreground uppercase">
            2. Tipografía
          </span>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3">
            {CUSTOM_FONTS.map((f) => {
              const active = fontId === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFontId(f.id)}
                  className={`flex flex-col items-center gap-0.5 rounded-xl border-2 px-2 py-2 transition active:scale-[0.97] ${
                    active
                      ? "border-brand bg-soft text-accent-foreground shadow-2xs"
                      : "border-border bg-background text-foreground hover:border-cyan/60"
                  }`}
                >
                  <span
                    style={{
                      fontFamily: f.cssVar,
                      textTransform: f.uppercase ? "uppercase" : undefined,
                    }}
                    className="text-lg leading-none font-bold"
                  >
                    {f.sample}
                  </span>
                  <span className="text-[11px] font-semibold">{f.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Colores visuales */}
        <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-extrabold tracking-wide text-muted-foreground uppercase">
                <Palette className="size-3.5 text-brand" /> 3. Color de tinta / texto
              </span>
              <span className="font-bold text-foreground">{inkColor.name}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {INK_COLOR_SWATCHES.map((swatch) => {
                const active = inkColor.hex === swatch.hex;
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    aria-label={`Color ${swatch.name}`}
                    aria-pressed={active}
                    title={swatch.name}
                    onClick={() => setInkColor(swatch)}
                    style={{ backgroundColor: swatch.hex }}
                    className={`grid size-8 place-items-center rounded-full border-2 transition active:scale-95 ${
                      active
                        ? "scale-110 border-cyan ring-2 ring-cyan/45"
                        : "border-black/15 hover:scale-105"
                    }`}
                  >
                    {active && (
                      <Check
                        className={`size-4 stroke-[3] ${swatch.light ? "text-[#102414]" : "text-white"}`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold tracking-wide text-muted-foreground uppercase">
                Color base / fondo
              </span>
              <span className="font-bold text-foreground">{baseColor.name}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {BASE_COLOR_SWATCHES.map((swatch) => {
                const active = baseColor.hex === swatch.hex;
                const isTransparent = swatch.hex === "transparent";
                return (
                  <button
                    key={swatch.name}
                    type="button"
                    aria-label={`Fondo ${swatch.name}`}
                    aria-pressed={active}
                    title={swatch.name}
                    onClick={() => setBaseColor(swatch)}
                    style={
                      isTransparent
                        ? {
                            backgroundImage:
                              "linear-gradient(45deg, #d4d4d8 25%, transparent 25%, transparent 75%, #d4d4d8 75%), linear-gradient(45deg, #d4d4d8 25%, #ffffff 25%, #ffffff 75%, #d4d4d8 75%)",
                            backgroundSize: "8px 8px",
                            backgroundPosition: "0 0, 4px 4px",
                          }
                        : { backgroundColor: swatch.hex }
                    }
                    className={`grid size-8 place-items-center rounded-full border-2 transition active:scale-95 ${
                      active
                        ? "scale-110 border-brand ring-2 ring-brand/45"
                        : "border-black/15 hover:scale-105"
                    }`}
                  >
                    {active && (
                      <Check
                        className={`size-4 stroke-[3] ${swatch.light ? "text-[#102414]" : "text-white"}`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4. Opciones reales del producto (tamaño, material, acabado...) */}
        {product.option_groups.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <span className="text-xs font-extrabold tracking-wide text-muted-foreground uppercase">
              4. Especificaciones del producto
            </span>
            {product.option_groups.map((group) => (
              <div key={group.id} className="flex flex-col gap-1.5">
                <span className="text-xs font-bold text-foreground">{group.name}</span>
                <div className="flex flex-wrap gap-1.5">
                  {group.options.map((opt) => {
                    const active = selected[group.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelected((prev) => ({ ...prev, [group.id]: opt.id }))}
                        className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-semibold transition active:scale-[0.97] ${
                          active
                            ? "border-brand bg-brand text-brand-foreground shadow-xs"
                            : "border-border bg-background text-foreground hover:border-cyan hover:bg-cyan-soft/45"
                        }`}
                      >
                        {active && <Check className="size-3 stroke-[2.5]" />}
                        {opt.name}
                        {opt.price_delta > 0 && (
                          <span
                            className={`rounded-full px-1.5 text-[10px] font-bold ${
                              active ? "bg-white/20 text-white" : "bg-soft text-accent-foreground"
                            }`}
                          >
                            +{money(opt.price_delta)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 5. Cantidad + atajos de mayoreo + notas */}
        <div className="flex flex-col gap-3 border-t border-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold tracking-wide text-muted-foreground uppercase">
              5. Cantidad y notas
            </span>
            {qtyPresets.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {qtyPresets.map((preset) => (
                  <button
                    key={preset.qty}
                    type="button"
                    aria-pressed={qty === preset.qty}
                    onClick={() => setQty(preset.qty)}
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-bold transition ${
                      qty === preset.qty
                        ? "border-cyan bg-cyan-soft text-cyan-foreground"
                        : "border-border bg-background text-muted-foreground hover:border-brand/60 hover:text-foreground"
                    }`}
                  >
                    {preset.qty} {product.unit}
                    {preset.discountPct > 0 && (
                      <span className="rounded-full bg-coral px-1.5 text-[10px] font-extrabold text-white">
                        -{preset.discountPct}%
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center overflow-hidden rounded-xl border-2 border-border bg-background focus-within:border-brand">
              <button
                type="button"
                aria-label="Disminuir cantidad"
                onClick={() => setQty((q) => Math.max(product.min_qty, q - 1))}
                className="grid size-10 place-items-center text-muted-foreground transition hover:bg-soft hover:text-brand"
              >
                <Minus className="size-4" />
              </button>
              <input
                type="number"
                value={qty}
                min={product.min_qty}
                onChange={(e) =>
                  setQty(Math.max(product.min_qty, Number(e.target.value) || product.min_qty))
                }
                aria-label="Cantidad"
                className="h-10 w-16 bg-transparent text-center text-sm font-bold text-foreground outline-none"
              />
              <button
                type="button"
                aria-label="Aumentar cantidad"
                onClick={() => setQty((q) => q + 1)}
                className="grid size-10 place-items-center text-muted-foreground transition hover:bg-soft hover:text-brand"
              >
                <Plus className="size-4" />
              </button>
            </div>
            <span className="text-xs text-muted-foreground">
              Mínimo: <strong className="text-foreground">{product.min_qty} {product.unit}</strong>
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="custom-notes" className="text-xs font-semibold text-muted-foreground">
              Indicaciones para tu boceto digital (opcional)
            </label>
            <Textarea
              id="custom-notes"
              value={notes}
              maxLength={400}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. Logo centrado arriba del texto, colores exactos Pantone o referencia especial..."
              className="min-h-18 rounded-xl bg-background text-sm"
            />
          </div>
        </div>

        {/* CTA final */}
        <button
          type="button"
          disabled={uploadingLogo}
          onClick={handleAddToQuote}
          className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl px-5 text-sm font-extrabold shadow-md transition active:scale-[0.98] disabled:opacity-50 ${
            justAdded
              ? "bg-cyan text-white shadow-cyan/30"
              : "bg-brand text-brand-foreground shadow-brand/25 hover:bg-brand/92 hover:shadow-lg"
          }`}
        >
          {justAdded ? (
            <>
              <Check className="size-4.5 stroke-[2.5]" /> ¡Agregado a tu cotización!
            </>
          ) : (
            <>
              <ShoppingBag className="size-4.5" /> Agregar personalizado · {money(priced.lineTotal)}
            </>
          )}
        </button>
      </div>
    </div>
  );
}

/**
 * Modal amplio del personalizador que se abre desde cualquier tarjeta de producto.
 */
export function ProductCustomizerDialog({
  open,
  onOpenChange,
  product,
  categoryName,
  generalTiers,
  initialSelectedOptions,
  initialQty,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product;
  categoryName: string;
  generalTiers: VolumeTier[];
  initialSelectedOptions?: Record<string, string>;
  initialQty?: number;
  onAdd?: (line: Omit<CartLine, "id">) => void;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <DialogPrimitive.Popup className="fixed inset-3 z-50 m-auto flex max-h-[92vh] w-auto max-w-5xl flex-col overflow-hidden rounded-[28px] border border-border bg-background shadow-2xl transition data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 sm:inset-6">
          <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-soft text-brand">
                <Wand2 className="size-4.5" />
              </span>
              <div>
                <DialogPrimitive.Title className="font-heading text-lg font-extrabold text-foreground sm:text-xl">
                  Personaliza: {product.name}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="text-xs text-muted-foreground">
                  {categoryName} · Configura tu diseño y agrégalo a tu cotización
                </DialogPrimitive.Description>
              </div>
            </div>

            <DialogPrimitive.Close
              aria-label="Cerrar personalizador"
              className="grid size-9 shrink-0 place-items-center rounded-full border border-border bg-background text-muted-foreground transition hover:border-coral/40 hover:bg-coral-soft hover:text-coral-foreground"
            >
              <XIcon className="size-4" />
            </DialogPrimitive.Close>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {open && (
              <ProductCustomizer
                product={product}
                categoryName={categoryName}
                generalTiers={generalTiers}
                initialSelectedOptions={initialSelectedOptions}
                initialQty={initialQty}
                onAdd={onAdd}
                onAdded={() => onOpenChange(false)}
              />
            )}
          </div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
