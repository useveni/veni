import crypto from "node:crypto";
import { STORE_RULES } from "@/data/catalog";
import type { OrderRecord } from "@/lib/orders-store";

const BASE_URL =
  process.env.YOUDRAW_BASE_URL || "https://api.youdraw.com.br/api/v1";

function isDryRun(): boolean {
  const flag = process.env.YOUDRAW_DRY_RUN;
  if (flag === "false" && process.env.YOUDRAW_API_KEY) return false;
  return true;
}

export interface ShippingOption {
  id: string;
  label: string;
  price: number;
  minTotalDays: number;
  maxTotalDays: number;
  carrier: string;
  etaText: string;
}

/**
 * Estima frete por faixa de CEP (quando YOUDRAW_DRY_RUN=true) ou consulta /api/v1 da YouDraw.
 * Soma sempre os 3 a 5 dias uteis de producao ao prazo de transporte.
 */
export async function quoteShipping(
  cepDigits: string,
  items: { sku?: string; quantity: number }[],
): Promise<ShippingOption[]> {
  const [prodMin, prodMax] = STORE_RULES.productionDaysRange;

  if (!isDryRun() && process.env.YOUDRAW_API_KEY) {
    try {
      const res = await fetch(`${BASE_URL}/orders/preview`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.YOUDRAW_API_KEY}`,
        },
        body: JSON.stringify({
          shipping_address: { zip_code: cepDigits },
          items: items.map((i) => ({
            sku: i.sku || "VN-DEFAULT",
            quantity: i.quantity,
          })),
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          shipping_options?: Array<{
            id?: string;
            name?: string;
            price?: number;
            delivery_days?: number;
          }>;
        };
        if (data.shipping_options && data.shipping_options.length > 0) {
          return data.shipping_options.map((opt, idx) => {
            const transit = Math.max(2, Number(opt.delivery_days || 5));
            const minDays = prodMin + transit;
            const maxDays = prodMax + transit;
            return {
              id: opt.id || (idx === 0 ? "padrao" : "expresso"),
              label: opt.name || (idx === 0 ? "Padrão" : "Expresso"),
              price: Number(opt.price || 18.9),
              minTotalDays: minDays,
              maxTotalDays: maxDays,
              carrier: opt.name || "Correios",
              etaText: `Chega entre ${minDays} e ${maxDays} dias úteis`,
            };
          });
        }
      }
    } catch {
      // Fallback deterministico por regiao de CEP
    }
  }

  // Fallback deterministico por regiao postal brasileira
  const firstDigit = Number(cepDigits[0] || "0");
  let stdPrice: number = STORE_RULES.defaultShippingStandard.price;
  let stdTransit = 4;
  let expPrice: number = STORE_RULES.defaultShippingExpress.price;
  let expTransit = 2;

  if (firstDigit >= 0 && firstDigit <= 3) {
    // SP, RJ, ES, MG (Sudeste)
    stdPrice = 18.9;
    stdTransit = 4;
    expPrice = 32.9;
    expTransit = 2;
  } else if (firstDigit >= 8 && firstDigit <= 9) {
    // PR, SC, RS (Sul)
    stdPrice = 21.9;
    stdTransit = 5;
    expPrice = 36.9;
    expTransit = 2;
  } else if (firstDigit === 7) {
    // Centro-Oeste
    stdPrice = 24.9;
    stdTransit = 6;
    expPrice = 42.9;
    expTransit = 3;
  } else {
    // Norte / Nordeste
    stdPrice = 28.9;
    stdTransit = 7;
    expPrice = 49.9;
    expTransit = 4;
  }

  const stdMin = prodMin + stdTransit;
  const stdMax = prodMax + stdTransit + 1;
  const expMin = prodMin + expTransit;
  const expMax = prodMax + expTransit;

  return [
    {
      id: "padrao",
      label: "Padrão",
      price: stdPrice,
      minTotalDays: stdMin,
      maxTotalDays: stdMax,
      carrier: "Correios PAC",
      etaText: `Chega entre ${stdMin} e ${stdMax} dias úteis`,
    },
    {
      id: "expresso",
      label: "Expresso",
      price: expPrice,
      minTotalDays: expMin,
      maxTotalDays: expMax,
      carrier: "Sedex",
      etaText: `Chega entre ${expMin} e ${expMax} dias úteis`,
    },
  ];
}

export async function dispatchOrderToYouDraw(order: OrderRecord): Promise<{
  provider: "youdraw" | "dry_run";
  youdrawOrderId: string;
  idempotencyKey: string;
}> {
  const idempotencyKey = `veni-order-${order.code}`;

  if (isDryRun() || !process.env.YOUDRAW_API_KEY) {
    console.info(
      `[YouDraw DRY_RUN] Pedido ${order.code} simulado com sucesso (Idempotency-Key: ${idempotencyKey}).`,
    );
    return {
      provider: "dry_run",
      youdrawOrderId: `yd-dry-${order.code.toLowerCase()}`,
      idempotencyKey,
    };
  }

  const res = await fetch(`${BASE_URL}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.YOUDRAW_API_KEY}`,
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({
      external_id: order.code,
      recipient: {
        name: order.customer.name,
        email: order.customer.email,
        document: order.customer.cpf,
        phone: order.customer.whatsapp,
      },
      shipping_address: {
        zip_code: order.address.cep.replace(/\D/g, ""),
        street: order.address.street,
        number: order.address.number,
        complement: order.address.complement || "",
        neighborhood: order.address.neighborhood,
        city: order.address.city,
        state: order.address.state,
      },
      items: order.items.map((item) => ({
        sku: item.youdrawSku || `${item.slug}-${item.size}`,
        quantity: item.quantity,
      })),
    }),
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`YouDraw API ${res.status}: ${errText}`);
  }

  const data = (await res.json()) as { id?: string; order_id?: string };
  return {
    provider: "youdraw",
    youdrawOrderId: String(data.id || data.order_id || idempotencyKey),
    idempotencyKey,
  };
}

export function verifyYouDrawWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  timestampHeader?: string | null,
): boolean {
  const secret = process.env.YOUDRAW_WEBHOOK_SECRET;
  if (!secret) return isDryRun();
  if (!signatureHeader) return false;

  const trimmedSig = signatureHeader.trim();
  const payload = timestampHeader ? `${timestampHeader}.${rawBody}` : rawBody;
  const expectedHex = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  const providedHex = trimmedSig.replace(/^(v1=|sha256=)/i, "");
  if (providedHex.length !== expectedHex.length) return false;
  return crypto.timingSafeEqual(
    Buffer.from(providedHex),
    Buffer.from(expectedHex),
  );
}
