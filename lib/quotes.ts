import { createServiceClient } from "@/lib/supabase/service";
import type { ProductCustomization } from "@/lib/customization";

// Tipo estructural del cliente de Supabase ya apuntado al schema "urdi" —
// evita repetir los genéricos de SupabaseClient (y el `any` que traen) en
// cada firma; sirve tanto para el cliente de sesión (lib/supabase/server.ts)
// como para el de service_role.
type StaffClient = ReturnType<typeof createServiceClient>;

export type QuoteStatus =
  | "nueva"
  | "enviada"
  | "aceptada"
  | "rechazada"
  | "en_produccion"
  | "lista_para_entregar"
  | "entregada";

export const QUOTE_STATUSES: readonly QuoteStatus[] = [
  "nueva",
  "enviada",
  "aceptada",
  "en_produccion",
  "lista_para_entregar",
  "entregada",
  "rechazada",
] as const;

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  nueva: "Nueva",
  enviada: "Enviada",
  aceptada: "Aceptada",
  en_produccion: "En producción",
  lista_para_entregar: "Lista para entregar",
  entregada: "Entregada",
  rechazada: "Rechazada",
};

// Orden secuencial del flujo normal (sin "rechazada", que es una rama aparte
// desde "nueva"/"enviada"). Lo usa el stepper visual del cliente y del panel.
export const QUOTE_STATUS_ORDER: readonly QuoteStatus[] = [
  "nueva",
  "enviada",
  "aceptada",
  "en_produccion",
  "lista_para_entregar",
  "entregada",
] as const;

export const STATUS_BADGE_CLASS: Record<QuoteStatus, string> = {
  nueva: "bg-cyan-soft text-cyan-foreground border-cyan/35",
  enviada: "bg-lime/55 text-[#0f2419] border-lime",
  aceptada: "bg-soft text-accent-foreground border-brand/35",
  en_produccion: "bg-deep text-deep-foreground border-deep",
  lista_para_entregar: "bg-ok/15 text-ok border-ok/35",
  entregada: "bg-brand text-brand-foreground border-brand",
  rechazada: "bg-coral-soft text-coral-foreground border-coral/35",
};

export const QUOTE_EVENT_LABELS: Record<string, string> = {
  creada: "Cotización creada",
  estado_cambiado: "Cambio de estado",
  whatsapp_enviado: "WhatsApp enviado",
  correo_enviado: "Correo enviado",
  pago_registrado: "Pago registrado",
  evidencia_agregada: "Evidencia agregada",
};

export type PaymentMethod = "efectivo" | "transferencia" | "terminal" | "mercado_pago";
export type PaymentStatus = "pendiente" | "aprobado" | "rechazado";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  efectivo: "Efectivo",
  transferencia: "Transferencia",
  terminal: "Terminal (tarjeta en el local)",
  mercado_pago: "Mercado Pago",
};

export type QuotePaymentRecord = {
  id: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  reference: string | null;
  mp_payment_id: string | null;
  evidence_path: string | null;
  created_at: string;
};

export type QuoteItemRecord = {
  id: string;
  product_name: string;
  category_name: string;
  options: Array<{ group: string; option: string; price_delta: number }>;
  customization: ProductCustomization | null;
  qty: number;
  unit: string;
  unit_price: number;
  discount_pct: number;
  line_total: number;
};

export type QuoteRecord = {
  id: string;
  folio: string;
  public_token: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  status: QuoteStatus;
  payment_status: PaymentStatus;
  subtotal: number;
  iva: number;
  total: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items: QuoteItemRecord[];
};

export type QuoteEventRecord = {
  id: string;
  type: string;
  data: Record<string, unknown>;
  actor_id: string | null;
  created_at: string;
};

type QuoteRow = {
  id: string;
  folio: string;
  public_token: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  status: QuoteStatus;
  payment_status: PaymentStatus;
  subtotal: number;
  iva: number;
  total: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  quote_items: Array<{
    id: string;
    product_name: string;
    category_name: string;
    options: QuoteItemRecord["options"];
    customization?: ProductCustomization | null;
    qty: number;
    unit: string;
    unit_price: number;
    discount_pct: number;
    line_total: number;
  }> | null;
};

function mapQuote(row: QuoteRow): QuoteRecord {
  return {
    id: row.id,
    folio: row.folio,
    public_token: row.public_token,
    customer_name: row.customer_name,
    customer_phone: row.customer_phone,
    customer_email: row.customer_email,
    status: row.status,
    payment_status: row.payment_status,
    subtotal: Number(row.subtotal),
    iva: Number(row.iva),
    total: Number(row.total),
    notes: row.notes,
    created_at: row.created_at,
    updated_at: row.updated_at,
    items: (row.quote_items ?? []).map((item) => ({
      id: item.id,
      product_name: item.product_name,
      category_name: item.category_name,
      options: item.options ?? [],
      customization: item.customization ?? null,
      qty: item.qty,
      unit: item.unit,
      unit_price: Number(item.unit_price),
      discount_pct: Number(item.discount_pct),
      line_total: Number(item.line_total),
    })),
  };
}

const QUOTE_SELECT = `
  id, folio, public_token, customer_name, customer_phone, customer_email, status, payment_status,
  subtotal, iva, total, notes, created_at, updated_at,
  quote_items ( id, product_name, category_name, options, customization, qty, unit, unit_price, discount_pct, line_total )
`;

const QUOTE_SELECT_LEGACY = `
  id, folio, public_token, customer_name, customer_phone, customer_email, status, payment_status,
  subtotal, iva, total, notes, created_at, updated_at,
  quote_items ( id, product_name, category_name, options, qty, unit, unit_price, discount_pct, line_total )
`;

function isMissingCustomizationColumn(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "42703" || Boolean(error.message?.includes("customization"));
}

export async function getQuoteByToken(token: string): Promise<QuoteRecord | null> {
  const supabase = createServiceClient();
  let { data, error } = await supabase
    .from("quotes")
    .select(QUOTE_SELECT)
    .eq("public_token", token)
    .single();

  if (isMissingCustomizationColumn(error)) {
    const fallback = await supabase
      .from("quotes")
      .select(QUOTE_SELECT_LEGACY)
      .eq("public_token", token)
      .single();
    data = fallback.data as typeof data;
    error = fallback.error;
  }

  if (error || !data) return null;
  return mapQuote(data as unknown as QuoteRow);
}

// Para el panel: lee con la sesión del empleado/admin (RLS de staff ya
// configurada en Supabase), no con service_role.
export async function getQuoteByIdForStaff(
  id: string,
  supabase: StaffClient
): Promise<QuoteRecord | null> {
  let { data, error } = await supabase.from("quotes").select(QUOTE_SELECT).eq("id", id).single();

  if (isMissingCustomizationColumn(error)) {
    const fallback = await supabase.from("quotes").select(QUOTE_SELECT_LEGACY).eq("id", id).single();
    data = fallback.data as typeof data;
    error = fallback.error;
  }

  if (error || !data) return null;
  return mapQuote(data as unknown as QuoteRow);
}

export async function getQuoteEvents(
  quoteId: string,
  supabase: StaffClient
): Promise<QuoteEventRecord[]> {
  const { data, error } = await supabase
    .from("quote_events")
    .select("id, type, data, actor_id, created_at")
    .eq("quote_id", quoteId)
    .order("created_at", { ascending: true });

  if (error) return [];
  return (data ?? []) as QuoteEventRecord[];
}

export async function getQuotePayments(
  quoteId: string,
  supabase: StaffClient
): Promise<QuotePaymentRecord[]> {
  const { data, error } = await supabase
    .from("quote_payments")
    .select("id, method, status, amount, reference, mp_payment_id, evidence_path, created_at")
    .eq("quote_id", quoteId)
    .order("created_at", { ascending: true });

  if (error) return [];
  return (data ?? []).map((row) => ({
    id: row.id,
    method: row.method,
    status: row.status,
    amount: Number(row.amount),
    reference: row.reference,
    mp_payment_id: row.mp_payment_id,
    evidence_path: row.evidence_path,
    created_at: row.created_at,
  }));
}

export type QuoteLookupRow = {
  folio: string;
  public_token: string;
  status: QuoteStatus;
  total: number;
  created_at: string;
};

// Para /mis-cotizaciones: lee con service_role, filtrando por correo del
// cliente. No expone el id ni el folio como criterio de búsqueda por sí
// mismos, solo el correo que ya se verificó con el enlace firmado.
export async function getQuotesByEmail(email: string): Promise<QuoteLookupRow[]> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("quotes")
    .select("folio, public_token, status, total, created_at")
    .eq("customer_email", email)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return [];
  return (data ?? []).map((row) => ({
    folio: row.folio,
    public_token: row.public_token,
    status: row.status,
    total: Number(row.total),
    created_at: row.created_at,
  }));
}

export type QuoteListFilters = {
  search?: string;
  status?: QuoteStatus;
  from?: string;
  to?: string;
};

export type QuoteListRow = {
  id: string;
  folio: string;
  customer_name: string;
  customer_phone: string;
  status: QuoteStatus;
  total: number;
  created_at: string;
};

export async function listQuotesForStaff(
  supabase: StaffClient,
  filters: QuoteListFilters
): Promise<QuoteListRow[]> {
  let query = supabase
    .from("quotes")
    .select("id, folio, customer_name, customer_phone, status, total, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (filters.status) query = query.eq("status", filters.status);
  if (filters.from) query = query.gte("created_at", filters.from);
  if (filters.to) query = query.lte("created_at", filters.to);

  const term = filters.search?.trim().replace(/[,()%]/g, "");
  if (term) {
    query = query.or(`folio.ilike.%${term}%,customer_name.ilike.%${term}%,customer_phone.ilike.%${term}%`);
  }

  const { data, error } = await query;
  if (error) return [];
  return (data ?? []).map((row) => ({
    id: row.id,
    folio: row.folio,
    customer_name: row.customer_name,
    customer_phone: row.customer_phone,
    status: row.status,
    total: Number(row.total),
    created_at: row.created_at,
  }));
}
