import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer";
import { money, formatDateTime } from "@/lib/format";
import { QUOTE_STATUS_LABELS, type QuoteRecord } from "@/lib/quotes";
import { siteConfig, contact } from "@/lib/config";

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 10, color: "#12291C", fontFamily: "Helvetica" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#0F3D26",
    color: "#E8F6EC",
    padding: 18,
    borderRadius: 8,
  },
  headerTitle: { fontSize: 18, fontFamily: "Helvetica-Bold" },
  headerMeta: { fontSize: 9, color: "#C7F07A", marginBottom: 2 },
  logo: { width: 70, height: 40, objectFit: "contain" },
  section: { marginTop: 16 },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#DBE9DC",
    paddingBottom: 4,
    marginBottom: 4,
    fontFamily: "Helvetica-Bold",
    color: "#5D7466",
    fontSize: 9,
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#DBE9DC",
    paddingVertical: 6,
  },
  colProduct: { flex: 3 },
  colQty: { flex: 1, textAlign: "right" },
  colTotal: { flex: 1, textAlign: "right" },
  totals: { marginTop: 10, alignItems: "flex-end" },
  totalsRow: { flexDirection: "row", gap: 24, marginBottom: 2 },
  totalsLabel: { color: "#5D7466" },
  grandTotal: { fontSize: 14, fontFamily: "Helvetica-Bold", color: "#1F8A4C" },
  footer: { marginTop: 24, fontSize: 8, color: "#5D7466" },
});

export function QuotePdfDocument({ quote, logoDataUri }: { quote: QuoteRecord; logoDataUri: string | null }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerMeta}>{siteConfig.name} Publicidad</Text>
            <Text style={styles.headerTitle}>Cotización {quote.folio}</Text>
            <Text style={{ fontSize: 9, marginTop: 4, color: "#E8F6EC" }}>
              {quote.customer_name} · creada el {formatDateTime(quote.created_at)}
            </Text>
            <Text style={{ fontSize: 9, marginTop: 2, color: "#E8F6EC" }}>
              Estado: {QUOTE_STATUS_LABELS[quote.status]}
            </Text>
          </View>
          {/* eslint-disable-next-line jsx-a11y/alt-text -- Image de @react-pdf/renderer, no es <img> HTML */}
          {logoDataUri && <Image src={logoDataUri} style={styles.logo} />}
        </View>

        <View style={styles.section}>
          <View style={styles.tableHeader}>
            <Text style={styles.colProduct}>Producto</Text>
            <Text style={styles.colQty}>Cantidad</Text>
            <Text style={styles.colTotal}>Importe</Text>
          </View>
          {quote.items.map((item) => (
            <View key={item.id} style={styles.row}>
              <View style={styles.colProduct}>
                <Text style={{ fontFamily: "Helvetica-Bold" }}>{item.product_name}</Text>
                <Text style={{ color: "#5D7466", fontSize: 8, marginTop: 2 }}>
                  {item.category_name}
                  {item.options.length > 0 && ` · ${item.options.map((o) => o.option).join(", ")}`}
                </Text>
              </View>
              <Text style={styles.colQty}>
                {item.qty} {item.unit}
              </Text>
              <Text style={styles.colTotal}>{money(item.line_total)}</Text>
            </View>
          ))}

          <View style={styles.totals}>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Subtotal</Text>
              <Text>{money(quote.subtotal)}</Text>
            </View>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>IVA (16%)</Text>
              <Text>{money(quote.iva)}</Text>
            </View>
            <View style={styles.totalsRow}>
              <Text style={styles.grandTotal}>Total</Text>
              <Text style={styles.grandTotal}>{money(quote.total)}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.footer}>
          {contact.phone} · {contact.email} · {contact.location}
        </Text>
      </Page>
    </Document>
  );
}
