import { Package, type LucideProps } from "lucide-react";
import * as icons from "lucide-react";

function toPascalCase(kebab: string): string {
  return kebab
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

/** Resuelve el nombre de ícono guardado en `categories.icon`/`products.icon` (kebab-case) a un componente de lucide-react. */
export function CategoryIcon({
  name,
  ...props
}: { name: string | null } & Omit<LucideProps, "name">) {
  const Icon = name ? ((icons as Record<string, unknown>)[toPascalCase(name)] as typeof Package | undefined) : undefined;
  const Resolved = Icon ?? Package;
  return <Resolved {...props} />;
}
