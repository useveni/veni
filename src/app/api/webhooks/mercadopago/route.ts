import { NextRequest, NextResponse } from "next/server";
import {
  getMercadoPagoOrder,
  verifyMercadoPagoWebhook,
} from "@/lib/mercadopago";
import {
  getOrderByCode,
  markDeliveryProcessed,
  updateOrderRecord,
} from "@/lib/orders-store";
import { sendPaymentConfirmedEmail } from "@/lib/email";
import { dispatchOrderToYouDraw } from "@/lib/youdraw";

export async function POST(request: NextRequest) {
  const xSignature = request.headers.get("x-signature");
  const xRequestId = request.headers.get("x-request-id");
  const queryDataId = request.nextUrl.searchParams.get("data.id");

  let body: { data?: { id?: string | number }; type?: string; action?: string } =
    {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: true });
  }

  const paymentId = String(queryDataId || body.data?.id || "");
  if (!paymentId) {
    return NextResponse.json({ ok: true });
  }

  const valid = verifyMercadoPagoWebhook({
    xSignature,
    xRequestId,
    dataId: paymentId,
  });
  if (!valid) {
    return NextResponse.json({ error: "Assinatura inválida." }, { status: 401 });
  }

  const deliveryKey = `mp:${paymentId}:${body.action || "update"}`;
  const isNew = await markDeliveryProcessed(deliveryKey);
  if (!isNew) {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  // Reconsulta oficial na Orders API do Mercado Pago (nunca confiar so no payload)
  const payment = await getMercadoPagoOrder(paymentId);
  if (!payment || !payment.external_reference) {
    return NextResponse.json({ ok: true });
  }

  const order = await getOrderByCode(payment.external_reference);
  if (!order) {
    return NextResponse.json({ ok: true });
  }

  if (payment.status === "approved" && order.payment.status !== "approved") {
    const nowIso = new Date().toISOString();
    let fulfillment = order.fulfillment;

    if (!fulfillment?.youdrawOrderId) {
      const yd = await dispatchOrderToYouDraw(order);
      fulfillment = {
        provider: yd.provider,
        youdrawOrderId: yd.youdrawOrderId,
        idempotencyKey: yd.idempotencyKey,
        dispatchedAt: nowIso,
        lastStatus: "in_production",
      };
    }

    const updated = await updateOrderRecord(order.code, (cur) => ({
      ...cur,
      status: "in_production",
      paidAt: nowIso,
      productionStartedAt: nowIso,
      payment: {
        ...cur.payment,
        status: "approved",
        providerPaymentId: payment.id,
      },
      fulfillment,
    }));

    if (updated) {
      await sendPaymentConfirmedEmail(updated);
    }
  }

  return NextResponse.json({ ok: true });
}
