"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { AdminProduct } from "@/lib/catalog";
import { createProduct, updateProduct } from "../actions";

export function ProductEditSheet({
  product,
  categoryId,
  categorySlug,
  onClose,
}: {
  product: AdminProduct | "new" | null;
  categoryId: string;
  categorySlug: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const isNew = product === "new";
  const editing = isNew ? null : product;

  async function handleSubmit(formData: FormData) {
    setSaving(true);
    setError(null);
    const result = isNew ? await createProduct(formData) : await updateProduct(formData);
    setSaving(false);

    if (result?.error) {
      setError(result.error);
      return;
    }
    router.refresh();
    onClose();
  }

  return (
    <Sheet open={product !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent>
        {product && (
          <form action={handleSubmit} className="flex h-full flex-col">
            <SheetHeader>
              <SheetTitle>{isNew ? "Nuevo producto" : "Editar producto"}</SheetTitle>
            </SheetHeader>
            {editing && <input type="hidden" name="productId" value={editing.id} />}
            {isNew && <input type="hidden" name="categoryId" value={categoryId} />}
            <input type="hidden" name="categorySlug" value={categorySlug} />

            <div className="flex flex-col gap-3 overflow-y-auto px-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="name" className="text-sm font-medium">
                  Nombre
                </label>
                <Input id="name" name="name" defaultValue={editing?.name ?? ""} required />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="description" className="text-sm font-medium">
                  Descripción
                </label>
                <Textarea id="description" name="description" defaultValue={editing?.description ?? ""} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="base_price" className="text-sm font-medium">
                    Precio base
                  </label>
                  <Input
                    id="base_price"
                    name="base_price"
                    type="number"
                    step="0.01"
                    min="0"
                    defaultValue={editing?.base_price ?? 0}
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="unit" className="text-sm font-medium">
                    Unidad
                  </label>
                  <Input id="unit" name="unit" defaultValue={editing?.unit ?? "pza"} required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="min_qty" className="text-sm font-medium">
                    Cantidad mínima
                  </label>
                  <Input
                    id="min_qty"
                    name="min_qty"
                    type="number"
                    step="1"
                    min="1"
                    defaultValue={editing?.min_qty ?? 1}
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="badge" className="text-sm font-medium">
                    Etiqueta (opcional)
                  </label>
                  <Input id="badge" name="badge" defaultValue={editing?.badge ?? ""} />
                </div>
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>

            <SheetFooter>
              <Button type="submit" disabled={saving}>
                {saving ? "Guardando..." : isNew ? "Crear producto" : "Guardar cambios"}
              </Button>
            </SheetFooter>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}
