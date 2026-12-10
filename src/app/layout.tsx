import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import type { ReactNode } from "react";
import { AuthProvider } from "@/components/auth/AuthProvider";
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
    default: "Veni",
    template: "Veni",
  },
  description:
    "Camisetas oversized de algodão pesado e quadros autorais inspirados na tradição católica. Desenho limpo, produção sob demanda no Brasil e 5% OFF no Pix.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://useveni.com.br",
  ),
  icons: {
    icon: [
      {
        url: "/brand/veni-mark-light.jpg",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/brand/veni-mark-dark.jpg",
        media: "(prefers-color-scheme: dark)",
      },
    ],
    apple: "/brand/veni-mark-light.jpg",
  },
  openGraph: {
    title: "Veni: camisetas e quadros católicos",
    description:
      "Desenho limpo, algodão pesado e produção sob demanda no Brasil.",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "/brand/veni-mark-light.jpg",
        width: 1024,
        height: 1024,
        alt: "Veni",
      },
    ],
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
        <AuthProvider>
          <CartProvider>
            <div className="vn-root">
              {children}
              <GlobalOverlays />
            </div>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
