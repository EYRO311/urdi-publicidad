import { readFile } from "fs/promises";
import path from "path";
import { renderToBuffer } from "@react-pdf/renderer";
import { getQuoteByToken } from "@/lib/quotes";
import { QuotePdfDocument } from "@/lib/pdf/quote-pdf";

let cachedLogoDataUri: string | null | undefined;

async function getLogoDataUri(): Promise<string | null> {
  if (cachedLogoDataUri !== undefined) return cachedLogoDataUri;
  try {
    const buffer = await readFile(path.join(process.cwd(), "public", "logo-urdi.png"));
    cachedLogoDataUri = `data:image/png;base64,${buffer.toString("base64")}`;
  } catch {
    cachedLogoDataUri = null;
  }
  return cachedLogoDataUri;
}

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const quote = await getQuoteByToken(token);
  if (!quote) {
    return new Response("No encontrado", { status: 404 });
  }

  const logoDataUri = await getLogoDataUri();
  const buffer = await renderToBuffer(QuotePdfDocument({ quote, logoDataUri }));

  return new Response(buffer as unknown as BodyInit, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${quote.folio}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
