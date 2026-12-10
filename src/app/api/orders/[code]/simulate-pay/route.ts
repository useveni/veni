import { NextResponse } from "next/server";
import { isMercadoPagoDryRun } from "@/lib/mercadopago";
import {
  getOrderByCode,
  sanitizeOrderForPublic,
  updateOrderRecord,
} from "@/lib/orders-store";
import { dispatchOrderToYouDraw } from "@/lib/youdraw";

export async function POST(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  if (!isMercadoPagoDryRun()) {
    return NextResponse.json(
      { error: "Simulação desativada em produção." },
      { status: 403 },
    );
  }

  const { code } = await context.params;
  const order = await getOrderByCode(code);
  if (!order) {
    return NextResponse.json(
      { error: "Pedido não encontrado." },
      { status: 404 },
    );
  }

  if (order.payment.status === "approved") {
    return NextResponse.json({ order: sanitizeOrderForPublic(order) });
  }

  const nowIso = new Date().toISOString();
  const yd = await dispatchOrderToYouDraw(order);

  const updated = await updateOrderRecord(order.code, (cur) => ({
    ...cur,
    status: "in_production",
    paidAt: nowIso,
    productionStartedAt: nowIso,
    payment: {
      ...cur.payment,
      status: "approved",
    },
    fulfillment: {
      provider: yd.provider,
      youdrawOrderId: yd.youdrawOrderId,
      idempotencyKey: yd.idempotencyKey,
      dispatchedAt: nowIso,
      lastStatus: "in_production",
    },
  }));

  return NextResponse.json({
    order: updated ? sanitizeOrderForPublic(updated) : sanitizeOrderForPublic(order),
  });
}
