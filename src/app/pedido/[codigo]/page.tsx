import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { OrderConfirmationClient } from "@/components/commerce/OrderConfirmationClient";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { isMercadoPagoDryRun } from "@/lib/mercadopago";
import { canAccessOrder } from "@/lib/order-access";
import { getOrderByCode, sanitizeOrderForPublic } from "@/lib/orders-store";

interface PageProps {
  params: Promise<{ codigo: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { codigo } = await params;
  return {
    title: `Pedido #${codigo.toUpperCase()}`,
    robots: { index: false, follow: false },
  };
}

export default async function PedidoCodigoPage({ params }: PageProps) {
  const { codigo } = await params;
  const order = await getOrderByCode(codigo);
  if (!order) notFound();

  const allowed = await canAccessOrder(order);
  if (!allowed) {
    redirect(`/rastrear?codigo=${encodeURIComponent(order.code)}`);
  }

  return (
    <>
      <Navbar announce={false} />
      <OrderConfirmationClient
        initialOrder={sanitizeOrderForPublic(order)}
        dryRun={isMercadoPagoDryRun()}
      />
      <Footer />
    </>
  );
}
