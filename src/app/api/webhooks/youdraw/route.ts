import { NextRequest, NextResponse } from "next/server";
import { sendOrderDeliveredEmail, sendTrackingEmail } from "@/lib/email";
import {
  getOrderByCode,
  markDeliveryProcessed,
  updateOrderRecord,
  type OrderStatus,
} from "@/lib/orders-store";
import { verifyYouDrawWebhookSignature } from "@/lib/youdraw";

interface YouDrawShipment {
  tracking_code?: string;
  tracking_url?: string;
  carrier?: string;
}

interface YouDrawWebhookPayload {
  id?: string;
  type?: string;
  event?: string;
  external_id?: string;
  order_code?: string;
  status?: string;
  tracking_code?: string;
  tracking_url?: string;
  carrier?: string;
  data?: {
    object?: string;
    order?: {
      id?: string;
      external_reference?: string;
      public_code?: string;
      status?: string;
      shipments?: YouDrawShipment[];
    };
    tracking?: YouDrawShipment;
  };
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

  const orderData = payload.data?.order;
  const trackingData = payload.data?.tracking ?? orderData?.shipments?.[0];
  const eventType = (
    payload.type ||
    payload.event ||
    request.headers.get("x-youdraw-event") ||
    ""
  ).toLowerCase();

  const code =
    orderData?.external_reference || payload.external_id || payload.order_code;
  if (!code) {
    return NextResponse.json({ ok: true });
  }

  const order = await getOrderByCode(code);
  if (!order) {
    return NextResponse.json({ ok: true });
  }

  const rawStatus = (orderData?.status || payload.status || eventType).toLowerCase();
  let nextStatus: OrderStatus = order.status;
  if (rawStatus.includes("deliver")) nextStatus = "delivered";
  else if (
    rawStatus.includes("ship") ||
    rawStatus.includes("dispatch") ||
    eventType === "order.tracking_updated"
  )
    nextStatus = "shipped";
  else if (rawStatus.includes("produc") || rawStatus.includes("print"))
    nextStatus = "in_production";
  else if (rawStatus.includes("cancel")) nextStatus = "cancelled";

  const trackingCode = trackingData?.tracking_code || payload.tracking_code;
  const trackingUrl = trackingData?.tracking_url || payload.tracking_url;
  const carrier = trackingData?.carrier || payload.carrier;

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
      carrier: carrier || cur.shipping.carrier,
      trackingCode: trackingCode || cur.shipping.trackingCode,
      trackingUrl: trackingUrl || cur.shipping.trackingUrl,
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
