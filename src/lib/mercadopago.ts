import crypto from "node:crypto";

function isDryRun(): boolean {
  if (process.env.MP_DRY_RUN === "false" && process.env.MP_ACCESS_TOKEN) {
    return false;
  }
  return true;
}

export interface PixPaymentResult {
  provider: "mercadopago" | "dry_run";
  providerPaymentId: string;
  status: "pending" | "approved" | "rejected";
  pixCode: string;
  pixQrBase64?: string;
  pixExpiresAt: string;
}

export interface CardPaymentResult {
  provider: "mercadopago" | "dry_run";
  providerPaymentId: string;
  status: "pending" | "approved" | "rejected";
  installments: number;
}

export async function createPixPayment(params: {
  orderCode: string;
  amount: number;
  payerEmail: string;
  payerName: string;
  payerCpf: string;
}): Promise<PixPaymentResult> {
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

  if (isDryRun() || !process.env.MP_ACCESS_TOKEN) {
    const mockCode = `00020126580014br.gov.bcb.pix0136veni-${params.orderCode.toLowerCase()}-dryrun5204000053039865406${params.amount
      .toFixed(2)
      .padStart(6, "0")}5802BR5904VENI6009SAO PAULO62120508${params.orderCode.replace(
      "-",
      "",
    )}6304ABCD`;
    return {
      provider: "dry_run",
      providerPaymentId: `mp-dry-${params.orderCode}`,
      status: "pending",
      pixCode: mockCode,
      pixExpiresAt: expiresAt,
    };
  }

  const [firstName, ...rest] = params.payerName.trim().split(/\s+/);
  const lastName = rest.join(" ") || firstName;
  const idempotencyKey = `veni-mp-pix-${params.orderCode}`;

  const res = await fetch("https://api.mercadopago.com/v1/payments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
      "X-Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({
      transaction_amount: Number(params.amount.toFixed(2)),
      description: `Veni · Pedido ${params.orderCode}`,
      payment_method_id: "pix",
      external_reference: params.orderCode,
      date_of_expiration: expiresAt,
      notification_url: process.env.NEXT_PUBLIC_SITE_URL
        ? `${process.env.NEXT_PUBLIC_SITE_URL}/api/webhooks/mercadopago`
        : undefined,
      payer: {
        email: params.payerEmail,
        first_name: firstName,
        last_name: lastName,
        identification: {
          type: "CPF",
          number: params.payerCpf.replace(/\D/g, ""),
        },
      },
    }),
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Mercado Pago Pix ${res.status}: ${errText}`);
  }

  const data = (await res.json()) as {
    id: number | string;
    status: string;
    point_of_interaction?: {
      transaction_data?: {
        qr_code?: string;
        qr_code_base64?: string;
      };
    };
  };

  return {
    provider: "mercadopago",
    providerPaymentId: String(data.id),
    status: data.status === "approved" ? "approved" : "pending",
    pixCode: data.point_of_interaction?.transaction_data?.qr_code || "",
    pixQrBase64: data.point_of_interaction?.transaction_data?.qr_code_base64,
    pixExpiresAt: expiresAt,
  };
}

export async function createCardPayment(params: {
  orderCode: string;
  amount: number;
  installments: number;
  token?: string;
  paymentMethodId?: string;
  issuerId?: string;
  payerEmail: string;
  payerCpf: string;
}): Promise<CardPaymentResult> {
  const safeInstallments = Math.min(3, Math.max(1, params.installments || 1));

  if (isDryRun() || !process.env.MP_ACCESS_TOKEN || !params.token) {
    return {
      provider: "dry_run",
      providerPaymentId: `mp-card-dry-${params.orderCode}`,
      status: "approved",
      installments: safeInstallments,
    };
  }

  const res = await fetch("https://api.mercadopago.com/v1/payments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
      "X-Idempotency-Key": `veni-mp-card-${params.orderCode}`,
    },
    body: JSON.stringify({
      transaction_amount: Number(params.amount.toFixed(2)),
      token: params.token,
      description: `Veni · Pedido ${params.orderCode}`,
      installments: safeInstallments,
      payment_method_id: params.paymentMethodId,
      issuer_id: params.issuerId,
      external_reference: params.orderCode,
      payer: {
        email: params.payerEmail,
        identification: {
          type: "CPF",
          number: params.payerCpf.replace(/\D/g, ""),
        },
      },
    }),
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Mercado Pago Cartão ${res.status}: ${errText}`);
  }

  const data = (await res.json()) as { id: number | string; status: string };
  return {
    provider: "mercadopago",
    providerPaymentId: String(data.id),
    status:
      data.status === "approved"
        ? "approved"
        : data.status === "rejected"
          ? "rejected"
          : "pending",
    installments: safeInstallments,
  };
}

export async function getMercadoPagoPayment(paymentId: string): Promise<{
  id: string;
  status: string;
  external_reference?: string;
} | null> {
  if (!process.env.MP_ACCESS_TOKEN) return null;
  const res = await fetch(
    `https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
      },
      signal: AbortSignal.timeout(10000),
    },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as {
    id: number | string;
    status: string;
    external_reference?: string;
  };
  return {
    id: String(data.id),
    status: data.status,
    external_reference: data.external_reference,
  };
}

export function verifyMercadoPagoWebhook(params: {
  xSignature: string | null;
  xRequestId: string | null;
  dataId: string | null;
}): boolean {
  const secret = process.env.MP_WEBHOOK_SECRET;
  if (!secret) return isDryRun();
  if (!params.xSignature || !params.xRequestId || !params.dataId) return false;

  const parts = Object.fromEntries(
    params.xSignature.split(",").map((part) => {
      const [k, v] = part.trim().split("=");
      return [k, v];
    }),
  );

  if (!parts.ts || !parts.v1) return false;
  const manifest = `id:${params.dataId};request-id:${params.xRequestId};ts:${parts.ts};`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(manifest)
    .digest("hex");

  if (parts.v1.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(parts.v1), Buffer.from(expected));
}

export function isMercadoPagoDryRun(): boolean {
  return isDryRun();
}
