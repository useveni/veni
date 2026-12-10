import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackOrderClient } from "@/components/commerce/TrackOrderClient";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "Rastrear pedido",
  description:
    "Acompanhe a produção e a entrega do seu pedido na Veni pelo número do pedido.",
};

export default function RastrearPage() {
  return (
    <>
      <Navbar announce={false} />
      <Suspense fallback={<div className="vn-container">Carregando...</div>}>
        <TrackOrderClient />
      </Suspense>
      <Footer />
    </>
  );
}
