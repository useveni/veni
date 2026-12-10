import { NextRequest, NextResponse } from "next/server";
import { onlyDigits } from "@/lib/commerce";
import { isMercadoPagoDryRun } from "@/lib/mercadopago";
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

  const identity = request.nextUrl.searchParams.get("identity")?.trim();
  if (identity !== undefined && identity !== null && identity !== "") {
    const emailMatch =
      order.customer.email.toLowerCase() === identity.toLowerCase();
    const cpfDigits = onlyDigits(identity);
    const cpfMatch = cpfDigits.length === 11 && order.customer.cpf === cpfDigits;

    if (!emailMatch && !cpfMatch) {
      return NextResponse.json(
        {
          error:
            "Os dados informados não conferem com este pedido. Confira o e-mail ou CPF usado na compra.",
        },
        { status: 403 },
      );
    }
  }

  return NextResponse.json({
    order: sanitizeOrderForPublic(order),
    dryRun: isMercadoPagoDryRun(),
  });
}
