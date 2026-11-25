import { createServiceClient } from "@/lib/supabase/service";

// Tipo estructural del cliente de Supabase ya apuntado al schema "urdi" —
// evita repetir los genéricos de SupabaseClient (y el `any` que traen) en
// cada firma; sirve tanto para el cliente de sesión (lib/supabase/server.ts)
// como para el de service_role.
type StaffClient = ReturnType<typeof createServiceClient>;

export type QuoteStatus = "nueva" | "enviada" | "aceptada" | "rechazada";

export const QUOTE_STATUSES: readonly QuoteStatus[] = [
  "nueva",
  "enviada",
  "aceptada",
  "rechazada",
] as const;

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  nueva: "Nueva",
  enviada: "Enviada",
  aceptada: "Aceptada",
  rechazada: "Rechazada",
};

export const QUOTE_EVENT_LABELS: Record<string, string> = {
  creada: "Cotización creada",
  estado_cambiado: "Cambio de estado",
  whatsapp_enviado: "WhatsApp enviado",
  correo_enviado: "Correo enviado",
};

export type QuoteItemRecord = {
  id: string;
  product_name: string;
  category_name: string;
  options: Array<{ group: string; option: string; price_delta: number }>;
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
      qty: item.qty,
      unit: item.unit,
      unit_price: Number(item.unit_price),
      discount_pct: Number(item.discount_pct),
      line_total: Number(item.line_total),
    })),
  };
}

const QUOTE_SELECT = `
  id, folio, public_token, customer_name, customer_phone, customer_email, status,
  subtotal, iva, total, notes, created_at, updated_at,
  quote_items ( id, product_name, category_name, options, qty, unit, unit_price, discount_pct, line_total )
`;

export async function getQuoteByToken(token: string): Promise<QuoteRecord | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("quotes")
    .select(QUOTE_SELECT)
    .eq("public_token", token)
    .single();

  if (error || !data) return null;
  return mapQuote(data as unknown as QuoteRow);
}

// Para el panel: lee con la sesión del empleado/admin (RLS de staff ya
// configurada en Supabase), no con service_role.
export async function getQuoteByIdForStaff(
  id: string,
  supabase: StaffClient
): Promise<QuoteRecord | null> {
  const { data, error } = await supabase.from("quotes").select(QUOTE_SELECT).eq("id", id).single();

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
