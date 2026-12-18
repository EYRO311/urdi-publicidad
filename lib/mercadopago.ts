import { MercadoPagoConfig, Preference, Payment } from "mercadopago";
import type { QuoteRecord } from "@/lib/quotes";

// Mientras el negocio no tenga cuenta de Mercado Pago en producción, se
// trabaja con credenciales de prueba (sandbox). Si no hay token configurado,
// el botón de pago con tarjeta simplemente no se muestra (ver app/q/[token]).
export function isMercadoPagoConfigured(): boolean {
  return Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN);
}

function getClient(): MercadoPagoConfig {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error("MERCADOPAGO_ACCESS_TOKEN no está configurado.");
  }
  return new MercadoPagoConfig({ accessToken });
}

export async function createPreference(quote: QuoteRecord): Promise<{ id: string; initPoint: string }> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const preference = new Preference(getClient());

  const result = await preference.create({
    body: {
      items: [
        {
          id: quote.id,
          title: `Cotización ${quote.folio} — Urdi Publicidad`,
          quantity: 1,
          unit_price: quote.total,
          currency_id: "MXN",
        },
      ],
      external_reference: quote.id,
      back_urls: {
        success: `${siteUrl}/q/${quote.public_token}?pago=exito`,
        pending: `${siteUrl}/q/${quote.public_token}?pago=pendiente`,
        failure: `${siteUrl}/q/${quote.public_token}?pago=error`,
      },
      auto_return: "approved",
      notification_url: `${siteUrl}/api/mercadopago/webhook`,
    },
  });

  if (!result.id || !result.init_point) {
    throw new Error("Mercado Pago no devolvió una preferencia válida.");
  }

  return { id: result.id, initPoint: result.init_point };
}

export async function getPayment(paymentId: string) {
  const payment = new Payment(getClient());
  return payment.get({ id: paymentId });
}
