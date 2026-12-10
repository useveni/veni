import { NextRequest, NextResponse } from "next/server";
import { isMercadoPagoDryRun } from "@/lib/mercadopago";
import { canAccessOrder } from "@/lib/order-access";
import { getOrderByCode, sanitizeOrderForPublic } from "@/lib/orders-store";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const order = await getOrderByCode(code);

  if (!order) {
    return NextResponse.json(
      { error: "Pedido não encontrado. Confira o número no e-mail de confirmação." },
      { status: 404 },
    );
  }

  const identity = request.nextUrl.searchParams.get("identity")?.trim() || null;
  const allowed = await canAccessOrder(order, identity);

  if (!allowed) {
    return NextResponse.json(
      {
        error: identity
          ? "Os dados informados não conferem com este pedido. Confira o e-mail ou CPF usado na compra."
          : "Informe o e-mail ou CPF usado na compra para consultar este pedido.",
      },
      { status: 403 },
    );
  }

  return NextResponse.json({
    order: sanitizeOrderForPublic(order),
    dryRun: isMercadoPagoDryRun(),
  });
}
