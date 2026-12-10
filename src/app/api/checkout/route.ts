import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProductBySlug } from "@/data/catalog";
import {
  calculateOrderTotals,
  isValidCPF,
  onlyDigits,
} from "@/lib/commerce";
import { getCurrentUser, updateUserProfile } from "@/lib/auth";
import {
  sendOrderReceivedEmail,
  sendPaymentConfirmedEmail,
} from "@/lib/email";
import { createCardPayment, createPixPayment } from "@/lib/mercadopago";
import { grantOrderAccessCookie } from "@/lib/order-access";
import {
  createOrderRecord,
  sanitizeOrderForPublic,
  updateOrderRecord,
  type OrderItemRecord,
} from "@/lib/orders-store";
import { checkRateLimit } from "@/lib/rate-limit";
import { dispatchOrderToYouDraw, quoteShipping } from "@/lib/youdraw";

const CheckoutSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(3, "Informe seu nome completo."),
    email: z.string().trim().email("Informe um e-mail válido."),
    cpf: z.string().trim().min(11, "Informe um CPF válido."),
    whatsapp: z.string().trim().min(10, "Informe um WhatsApp com DDD."),
  }),
  address: z.object({
    cep: z.string().trim().min(8, "Informe um CEP válido."),
    street: z.string().trim().min(2, "Informe a rua."),
    number: z.string().trim().min(1, "Informe o número."),
    complement: z.string().trim().optional(),
    neighborhood: z.string().trim().min(2, "Informe o bairro."),
    city: z.string().trim().min(2, "Informe a cidade."),
    state: z.string().trim().min(2).max(2, "Informe a UF com 2 letras."),
  }),
  shippingMethodId: z.string().default("padrao"),
  paymentMethod: z.enum(["pix", "card"]),
  card: z
    .object({
      installments: z.number().int().min(1).max(3).default(1),
      token: z.string().optional(),
      paymentMethodId: z.string().optional(),
      issuerId: z.string().optional(),
    })
    .optional(),
  couponCode: z.string().trim().optional().nullable(),
  items: z
    .array(
      z.object({
        slug: z.string().min(1),
        colorId: z.string().min(1),
        size: z.string().min(1),
        quantity: z.number().int().min(1).max(10),
      }),
    )
    .min(1, "Sua sacola está vazia."),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`checkout:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Muitas tentativas em sequência. Aguarde um instante." },
      { status: 429 },
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const parsed = CheckoutSchema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Verifique os campos obrigatórios.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const payload = parsed.data;
  const cpfDigits = onlyDigits(payload.customer.cpf);
  if (!isValidCPF(cpfDigits)) {
    return NextResponse.json(
      { error: "CPF inválido. Confira os dígitos informados." },
      { status: 400 },
    );
  }

  const cepDigits = onlyDigits(payload.address.cep);
  if (cepDigits.length !== 8) {
    return NextResponse.json(
      { error: "CEP inválido. Informe os 8 dígitos." },
      { status: 400 },
    );
  }

  // Recalcular tudo no servidor a partir do catalogo canonico (nunca confiar em preco do cliente)
  const verifiedItems: OrderItemRecord[] = [];
  let subtotal = 0;

  for (const item of payload.items) {
    const product = getProductBySlug(item.slug);
    if (!product || product.soldOut) {
      return NextResponse.json(
        { error: `O item "${item.slug}" não está disponível no momento.` },
        { status: 400 },
      );
    }
    const color =
      product.colors.find((c) => c.id === item.colorId) ?? product.colors[0];
    const sizeObj = product.sizes.find(
      (s) => s.id === item.size && s.inStock,
    );
    if (!sizeObj) {
      return NextResponse.json(
        {
          error: `O tamanho ${item.size} de ${product.name} está indisponível.`,
        },
        { status: 400 },
      );
    }

    subtotal += product.price * item.quantity;
    verifiedItems.push({
      slug: product.slug,
      name: product.name,
      category: product.category,
      colorId: color.id,
      colorLabel: color.label,
      colorHex: color.hex,
      colorStroke: color.stroke,
      colorPrint: color.print,
      artTitle: product.artTitle,
      chestText: product.chestText,
      size: sizeObj.id,
      youdrawSku: sizeObj.youdrawSku,
      quantity: item.quantity,
      unitPrice: product.price,
    });
  }

  const shippingOptions = await quoteShipping(
    cepDigits,
    verifiedItems.map((i) => ({ sku: i.youdrawSku, quantity: i.quantity })),
  );
  const chosenShipping =
    shippingOptions.find((o) => o.id === payload.shippingMethodId) ??
    shippingOptions[0];

  const totals = calculateOrderTotals({
    subtotal,
    shippingBase: chosenShipping.price,
    paymentMethod: payload.paymentMethod,
    couponCode: payload.couponCode,
  });

  // Criar registro do pedido primeiro para obter codigo sequencial VN-xxxx
  let order = await createOrderRecord({
    status: "awaiting_payment",
    customer: {
      name: payload.customer.name,
      email: payload.customer.email.toLowerCase(),
      cpf: cpfDigits,
      whatsapp: onlyDigits(payload.customer.whatsapp),
    },
    address: {
      cep: `${cepDigits.slice(0, 5)}-${cepDigits.slice(5)}`,
      street: payload.address.street,
      number: payload.address.number,
      complement: payload.address.complement || undefined,
      neighborhood: payload.address.neighborhood,
      city: payload.address.city,
      state: payload.address.state.toUpperCase(),
    },
    shipping: {
      methodId: chosenShipping.id,
      methodLabel: chosenShipping.label,
      price: totals.shipping,
      minTotalDays: chosenShipping.minTotalDays,
      maxTotalDays: chosenShipping.maxTotalDays,
      carrier: chosenShipping.carrier,
    },
    payment: {
      method: payload.paymentMethod,
      provider: "dry_run",
      status: "pending",
      installments:
        payload.paymentMethod === "card"
          ? payload.card?.installments ?? 1
          : 1,
    },
    totals: {
      subtotal: totals.subtotal,
      couponCode: payload.couponCode?.trim().toUpperCase() || undefined,
      couponDiscount: totals.couponDiscount,
      shipping: totals.shipping,
      pixDiscount: totals.pixDiscount,
      total: totals.total,
    },
    items: verifiedItems,
  });

  try {
    if (payload.paymentMethod === "pix") {
      const pixRes = await createPixPayment({
        orderCode: order.code,
        amount: totals.total,
        payerEmail: order.customer.email,
        payerName: order.customer.name,
        payerCpf: order.customer.cpf,
        payerState: order.address.state,
      });

      order =
        (await updateOrderRecord(order.code, (cur) => ({
          ...cur,
          payment: {
            ...cur.payment,
            provider: pixRes.provider,
            providerPaymentId: pixRes.providerPaymentId,
            status: pixRes.status,
            pixCode: pixRes.pixCode,
            pixQrBase64: pixRes.pixQrBase64,
            pixExpiresAt: pixRes.pixExpiresAt,
          },
        }))) ?? order;
    } else {
      const cardRes = await createCardPayment({
        orderCode: order.code,
        amount: totals.total,
        installments: payload.card?.installments ?? 1,
        token: payload.card?.token,
        paymentMethodId: payload.card?.paymentMethodId,
        issuerId: payload.card?.issuerId,
        payerEmail: order.customer.email,
        payerName: order.customer.name,
        payerCpf: order.customer.cpf,
        payerState: order.address.state,
      });

      if (cardRes.status === "rejected") {
        await updateOrderRecord(order.code, (cur) => ({
          ...cur,
          status: "cancelled",
          payment: {
            ...cur.payment,
            provider: cardRes.provider,
            providerPaymentId: cardRes.providerPaymentId,
            status: "rejected",
          },
        }));
        return NextResponse.json(
          { error: "Pagamento no cartão não aprovado. Tente outro cartão ou pague com Pix." },
          { status: 402 },
        );
      }

      const nowIso = new Date().toISOString();
      order =
        (await updateOrderRecord(order.code, (cur) => ({
          ...cur,
          status: cardRes.status === "approved" ? "in_production" : "awaiting_payment",
          paidAt: cardRes.status === "approved" ? nowIso : undefined,
          productionStartedAt: cardRes.status === "approved" ? nowIso : undefined,
          payment: {
            ...cur.payment,
            provider: cardRes.provider,
            providerPaymentId: cardRes.providerPaymentId,
            status: cardRes.status,
            installments: cardRes.installments,
          },
        }))) ?? order;

      if (cardRes.status === "approved") {
        const yd = await dispatchOrderToYouDraw(order);
        order =
          (await updateOrderRecord(order.code, (cur) => ({
            ...cur,
            fulfillment: {
              provider: yd.provider,
              youdrawOrderId: yd.youdrawOrderId,
              idempotencyKey: yd.idempotencyKey,
              dispatchedAt: new Date().toISOString(),
              lastStatus: "in_production",
            },
          }))) ?? order;
      }
    }
  } catch (err) {
    console.error("[Checkout] Erro ao processar pagamento:", err);
    return NextResponse.json(
      { error: "Não foi possível iniciar o pagamento agora. Tente novamente." },
      { status: 502 },
    );
  }

  if (order.payment.status === "approved") {
    await sendPaymentConfirmedEmail(order);
  } else {
    await sendOrderReceivedEmail(order);
  }

  // Se o cliente estiver logado, salva automaticamente seus dados e endereço para a próxima compra
  try {
    const loggedUser = await getCurrentUser();
    if (loggedUser) {
      await updateUserProfile(loggedUser.id, {
        name: order.customer.name,
        cpf: order.customer.cpf,
        whatsapp: order.customer.whatsapp,
        address: order.address,
      });
    }
  } catch {
    // non-fatal
  }

  // Permite que o comprador convidado visualize e acompanhe este pedido recém-criado
  await grantOrderAccessCookie(order.code);

  return NextResponse.json({
    order: sanitizeOrderForPublic(order),
  });
}
