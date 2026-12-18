import { createHmac, timingSafeEqual } from "crypto";
import { NextRequest } from "next/server";
import { getPayment } from "@/lib/mercadopago";
import { createServiceClient } from "@/lib/supabase/service";

// Valida la firma según el esquema oficial de Mercado Pago:
// header "x-signature: ts=<ts>,v1=<hash>", manifest "id:<data.id>;request-id:<x-request-id>;ts:<ts>;"
// firmado con HMAC-SHA256 usando MERCADOPAGO_WEBHOOK_SECRET.
function isValidSignature(req: NextRequest, dataId: string): boolean {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret) return false;

  const signatureHeader = req.headers.get("x-signature");
  const requestId = req.headers.get("x-request-id");
  if (!signatureHeader || !requestId) return false;

  const parts = Object.fromEntries(
    signatureHeader.split(",").map((p) => {
      const [key, value] = p.split("=");
      return [key?.trim(), value?.trim()];
    })
  );
  const ts = parts.ts;
  const v1 = parts.v1;
  if (!ts || !v1) return false;

  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${ts};`;
  const expected = createHmac("sha256", secret).update(manifest).digest("hex");

  const expectedBuf = Buffer.from(expected, "hex");
  const receivedBuf = Buffer.from(v1, "hex");
  if (expectedBuf.length !== receivedBuf.length) return false;
  return timingSafeEqual(expectedBuf, receivedBuf);
}

export async function POST(req: NextRequest) {
  const url = new URL(req.url);
  const body = await req.json().catch(() => null);

  const dataId = url.searchParams.get("data.id") ?? body?.data?.id;
  const type = url.searchParams.get("type") ?? body?.type;

  if (!dataId || type !== "payment") {
    return new Response(null, { status: 200 });
  }

  if (!isValidSignature(req, String(dataId))) {
    return new Response("Firma inválida", { status: 401 });
  }

  const payment = await getPayment(String(dataId));
  const quoteId = payment.external_reference;
  if (!quoteId) {
    return new Response(null, { status: 200 });
  }

  const supabase = createServiceClient();
  const status = payment.status === "approved" ? "aprobado" : payment.status === "rejected" ? "rechazado" : "pendiente";

  await supabase
    .from("quote_payments")
    .upsert(
      {
        quote_id: quoteId,
        method: "mercado_pago",
        status,
        amount: payment.transaction_amount ?? 0,
        mp_payment_id: String(payment.id),
        mp_preference_id: payment.order?.id ? String(payment.order.id) : null,
        raw_payload: payment,
      },
      { onConflict: "mp_payment_id" }
    );

  if (status === "aprobado") {
    await supabase
      .from("quotes")
      .update({ payment_status: "aprobado", updated_at: new Date().toISOString() })
      .eq("id", quoteId);

    await supabase.from("quote_events").insert({
      quote_id: quoteId,
      type: "pago_registrado",
      data: { method: "mercado_pago", amount: payment.transaction_amount, canal: "mercado_pago" },
    });
  }

  return new Response(null, { status: 200 });
}

export async function GET() {
  return new Response(null, { status: 200 });
}
