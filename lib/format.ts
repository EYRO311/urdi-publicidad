const formatter = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

export function money(value: number): string {
  return formatter.format(value);
}

const dateTimeFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Mexico_City",
});

export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso));
}
