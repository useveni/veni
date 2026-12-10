import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/commerce/CartProvider";
import { GlobalOverlays } from "@/components/layout/GlobalOverlays";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Veni — Camisetas e quadros com fé católica de verdade",
    template: "%s · Veni",
  },
  description:
    "Camisetas oversized de algodão pesado e quadros autorais inspirados na tradição católica. Desenho limpo, produção sob demanda no Brasil, 5% OFF no Pix.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://useveni.com.br",
  ),
  openGraph: {
    title: "Veni — Camisetas e quadros com fé católica de verdade",
    description:
      "Desenho limpo, algodão pesado, produção sob demanda no Brasil.",
    locale: "pt_BR",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${instrumentSerif.variable} ${inter.variable}`}
      data-theme="light"
    >
      <body>
        <CartProvider>
          <div className="vn-root">
            {children}
            <GlobalOverlays />
          </div>
        </CartProvider>
      </body>
    </html>
  );
}
