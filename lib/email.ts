import { money } from "@/lib/format";
import { siteConfig } from "@/lib/config";

export type QuoteEmailItem = {
  productName: string;
  optionsLabel: string;
  qty: number;
  unit: string;
  lineTotal: number;
};

export type QuoteEmailInput = {
  to: string;
  customerName: string;
  folio: string;
  token: string;
  items: QuoteEmailItem[];
  subtotal: number;
  iva: number;
  total: number;
};

function buildHtml(input: QuoteEmailInput): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const quoteUrl = `${siteUrl}/q/${input.token}`;
  const rows = input.items
    .map(
      (item) => `
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #DBE9DC;">
            <strong>${item.productName}</strong>${item.optionsLabel ? `<br><span style="color:#5D7466;font-size:13px;">${item.optionsLabel}</span>` : ""}
            <br><span style="color:#5D7466;font-size:13px;">${item.qty} ${item.unit}</span>
          </td>
          <td style="padding:8px 0;border-bottom:1px solid #DBE9DC;text-align:right;white-space:nowrap;">
            ${money(item.lineTotal)}
          </td>
        </tr>`
    )
    .join("");

  return `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#12291C;">
      <div style="background:#0F3D26;color:#E8F6EC;padding:20px 24px;border-radius:16px 16px 0 0;">
        <p style="margin:0;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#C7F07A;">${siteConfig.name} Publicidad</p>
        <h1 style="margin:6px 0 0;font-size:22px;">Tu cotización ${input.folio}</h1>
      </div>
      <div style="border:1px solid #DBE9DC;border-top:none;padding:20px 24px;border-radius:0 0 16px 16px;">
        <p>Hola ${input.customerName}, esta es tu propuesta de ${siteConfig.name}:</p>
        <table style="width:100%;border-collapse:collapse;">${rows}</table>
        <table style="width:100%;margin-top:12px;font-size:14px;">
          <tr><td>Subtotal</td><td style="text-align:right;">${money(input.subtotal)}</td></tr>
          <tr><td>IVA (16%)</td><td style="text-align:right;">${money(input.iva)}</td></tr>
          <tr><td style="font-weight:bold;font-size:17px;padding-top:6px;">Total</td><td style="text-align:right;font-weight:bold;font-size:17px;padding-top:6px;">${money(input.total)}</td></tr>
        </table>
        <p style="margin-top:20px;">
          <a href="${quoteUrl}" style="background:#1F8A4C;color:#ffffff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold;display:inline-block;">Ver mi cotización</a>
        </p>
        <p style="color:#5D7466;font-size:12px;margin-top:24px;">Folio: ${input.folio} · ${quoteUrl}</p>
      </div>
    </div>`;
}

/**
 * Un solo fetch a la API HTTP de Resend cubre el envío (no se justifica
 * agregar el paquete `resend`). No lanza si falla — el envío de correo es un
 * respaldo, no debe tumbar la operación que lo dispara (CLAUDE.md §6).
 */
async function sendEmail(input: { to: string; subject: string; html: string; bcc?: string }): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) return false;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        bcc: input.bcc ? [input.bcc] : undefined,
        subject: input.subject,
        html: input.html,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Envía la propuesta de cotización con sus partidas y totales. */
export async function sendQuoteEmail(input: QuoteEmailInput): Promise<boolean> {
  const businessEmail = process.env.BUSINESS_EMAIL;
  return sendEmail({
    to: input.to,
    bcc: businessEmail,
    subject: `Tu cotización ${input.folio} — ${siteConfig.name} Publicidad`,
    html: buildHtml(input),
  });
}

/** Envía la liga para consultar las cotizaciones asociadas a un correo (/mis-cotizaciones). */
export async function sendQuoteLookupEmail(input: { to: string; link: string }): Promise<boolean> {
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;color:#12291C;">
      <div style="background:#0F3D26;color:#E8F6EC;padding:20px 24px;border-radius:16px 16px 0 0;">
        <p style="margin:0;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#C7F07A;">${siteConfig.name} Publicidad</p>
        <h1 style="margin:6px 0 0;font-size:20px;">Tus cotizaciones</h1>
      </div>
      <div style="border:1px solid #DBE9DC;border-top:none;padding:20px 24px;border-radius:0 0 16px 16px;">
        <p>Pediste ver tus cotizaciones. Da clic en el botón para verlas (la liga vence en 15 minutos):</p>
        <p style="margin-top:20px;">
          <a href="${input.link}" style="background:#1F8A4C;color:#ffffff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold;display:inline-block;">Ver mis cotizaciones</a>
        </p>
        <p style="color:#5D7466;font-size:12px;margin-top:24px;">Si no pediste esto, puedes ignorar este correo.</p>
      </div>
    </div>`;

  return sendEmail({
    to: input.to,
    subject: `Tus cotizaciones — ${siteConfig.name} Publicidad`,
    html,
  });
}
