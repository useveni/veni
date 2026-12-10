import { NextRequest, NextResponse } from "next/server";
import { sendOrderDeliveredEmail, sendTrackingEmail } from "@/lib/email";
import {
  getOrderByCode,
  markDeliveryProcessed,
  updateOrderRecord,
  type OrderStatus,
} from "@/lib/orders-store";
import { verifyYouDrawWebhookSignature } from "@/lib/youdraw";

interface YouDrawWebhookPayload {
  event?: string;
  external_id?: string;
  order_code?: string;
  status?: string;
  tracking_code?: string;
  tracking_url?: string;
  carrier?: string;
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature =
    request.headers.get("x-youdraw-signature") ||
    request.headers.get("x-hub-signature-256");
  const timestamp = request.headers.get("x-youdraw-timestamp");

  if (!verifyYouDrawWebhookSignature(rawBody, signature, timestamp)) {
    return NextResponse.json({ error: "Assinatura inválida." }, { status: 401 });
  }

  const deliveryId = request.headers.get("x-youdraw-delivery");
  if (deliveryId) {
    const isNew = await markDeliveryProcessed(`yd:${deliveryId}`);
    if (!isNew) {
      return NextResponse.json({ ok: true, duplicate: true });
    }
  }

  let payload: YouDrawWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as YouDrawWebhookPayload;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const code = payload.external_id || payload.order_code;
  if (!code) {
    return NextResponse.json({ ok: true });
  }

  const order = await getOrderByCode(code);
  if (!order) {
    return NextResponse.json({ ok: true });
  }

  const rawStatus = (payload.status || payload.event || "").toLowerCase();
  let nextStatus: OrderStatus = order.status;
  if (rawStatus.includes("deliver")) nextStatus = "delivered";
  else if (rawStatus.includes("ship") || rawStatus.includes("dispatch"))
    nextStatus = "shipped";
  else if (rawStatus.includes("produc") || rawStatus.includes("print"))
    nextStatus = "in_production";
  else if (rawStatus.includes("cancel")) nextStatus = "cancelled";

  const nowIso = new Date().toISOString();
  const updated = await updateOrderRecord(order.code, (cur) => ({
    ...cur,
    status: nextStatus,
    productionStartedAt:
      nextStatus === "in_production" && !cur.productionStartedAt
        ? nowIso
        : cur.productionStartedAt,
    shippedAt:
      nextStatus === "shipped" && !cur.shippedAt ? nowIso : cur.shippedAt,
    deliveredAt:
      nextStatus === "delivered" && !cur.deliveredAt ? nowIso : cur.deliveredAt,
    shipping: {
      ...cur.shipping,
      carrier: payload.carrier || cur.shipping.carrier,
      trackingCode: payload.tracking_code || cur.shipping.trackingCode,
      trackingUrl: payload.tracking_url || cur.shipping.trackingUrl,
    },
    fulfillment: {
      provider: cur.fulfillment?.provider || "youdraw",
      ...cur.fulfillment,
      lastStatus: rawStatus || nextStatus,
    },
  }));

  if (updated && nextStatus === "shipped" && order.status !== "shipped") {
    await sendTrackingEmail(updated);
  } else if (
    updated &&
    nextStatus === "delivered" &&
    order.status !== "delivered"
  ) {
    await sendOrderDeliveredEmail(updated);
  }

  return NextResponse.json({ ok: true });
}
