import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Caveat,
  Inter,
  JetBrains_Mono,
  Oswald,
  Playfair_Display,
} from "next/font/google";
import { CartProvider } from "@/components/cotizador/cart-context";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "700", "800"],
});

const playfair = Playfair_Display({
  variable: "--font-serif-custom",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const caveat = Caveat({
  variable: "--font-script-custom",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const oswald = Oswald({
  variable: "--font-display-custom",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono-custom",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: "Urdi — Cotiza sellos, pulseras, bordados y más",
  description:
    "Stickers, sellos, bordados, pulseras y reconocimientos personalizados. Arma tu cotización en minutos y recíbela por WhatsApp o correo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`light ${inter.variable} ${bricolage.variable} ${playfair.variable} ${caveat.variable} ${oswald.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <body className="min-h-screen bg-white text-foreground">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
