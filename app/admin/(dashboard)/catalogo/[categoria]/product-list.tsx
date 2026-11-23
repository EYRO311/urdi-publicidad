"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ImagePlus, Pencil, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { money } from "@/lib/format";
import { productImageUrl } from "@/lib/storage";
import type { AdminProduct } from "@/lib/catalog";
import { moveProduct, toggleProductActive, uploadProductImage } from "../actions";
import { ProductEditSheet } from "./product-edit-sheet";

export function ProductList({
  categoryId,
  categorySlug,
  products,
}: {
  categoryId: string;
  categorySlug: string;
  products: AdminProduct[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState<AdminProduct | "new" | null>(null);
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  function handleMove(productId: string, direction: "up" | "down") {
    startTransition(async () => {
      await moveProduct(productId, categoryId, categorySlug, direction);
      router.refresh();
    });
  }

  function handleToggle(productId: string, active: boolean) {
    startTransition(async () => {
      await toggleProductActive(productId, categorySlug, active);
      router.refresh();
    });
  }

  async function handleImageChange(productId: string, file: File | undefined) {
    if (!file) return;
    setImageError(null);
    setUploadingId(productId);

    const formData = new FormData();
    formData.set("productId", productId);
    formData.set("categorySlug", categorySlug);
    formData.set("file", file);

    const result = await uploadProductImage(formData);
    setUploadingId(null);

    if (result?.error) {
      setImageError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <>
      <div className="flex justify-end">
        <Button type="button" size="sm" onClick={() => setEditing("new")}>
          <Plus /> Nuevo producto
        </Button>
      </div>

      {imageError && <p className="text-sm text-destructive">{imageError}</p>}
      <div className="flex flex-col gap-2">
        {products.map((product, index) => {
          const imageUrl = productImageUrl(product.image_path);

          return (
            <Card key={product.id} className={!product.active ? "opacity-60" : undefined}>
              <CardContent className="flex items-center gap-3 py-1">
                <div className="flex flex-col">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    disabled={isPending || index === 0}
                    onClick={() => handleMove(product.id, "up")}
                    aria-label="Subir"
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    disabled={isPending || index === products.length - 1}
                    onClick={() => handleMove(product.id, "down")}
                    aria-label="Bajar"
                  >
                    <ArrowDown />
                  </Button>
                </div>

                <button
                  type="button"
                  onClick={() => fileInputs.current[product.id]?.click()}
                  className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-soft"
                  aria-label="Cambiar imagen"
                >
                  {imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imageUrl} alt={product.name} className="size-full object-cover" />
                  ) : (
                    <ImagePlus className="size-5 text-muted-foreground" />
                  )}
                  {uploadingId === product.id && (
                    <div className="absolute inset-0 grid place-items-center bg-background/70 text-[10px]">
                      Subiendo…
                    </div>
                  )}
                </button>
                <input
                  ref={(el) => {
                    fileInputs.current[product.id] = el;
                  }}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageChange(product.id, e.target.files?.[0])}
                />

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium">{product.name}</span>
                    {product.badge && <Badge variant="secondary">{product.badge}</Badge>}
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {money(product.base_price)} / {product.unit} · mín. {product.min_qty}
                  </span>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setEditing(product)}
                  aria-label="Editar"
                >
                  <Pencil />
                </Button>

                <Switch
                  checked={product.active}
                  disabled={isPending}
                  onCheckedChange={(checked) => handleToggle(product.id, checked)}
                  aria-label={product.active ? "Desactivar" : "Activar"}
                />
              </CardContent>
            </Card>
          );
        })}
        {products.length === 0 && (
          <p className="text-sm text-muted-foreground">Esta categoría no tiene productos todavía.</p>
        )}
      </div>

      <ProductEditSheet
        key={editing === "new" || editing === null ? (editing ?? "none") : editing.id}
        product={editing}
        categoryId={categoryId}
        categorySlug={categorySlug}
        onClose={() => setEditing(null)}
      />
    </>
  );
}
