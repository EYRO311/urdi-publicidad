const formatter = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

export function money(value: number): string {
  return formatter.format(value);
}
