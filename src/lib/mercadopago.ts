import crypto from "node:crypto";

const MP_ORDERS_URL = "https://api.mercadopago.com/v1/orders";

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

type NormalizedStatus = "pending" | "approved" | "rejected";

interface MpOrderTransaction {
  id?: string;
  status?: string;
  status_detail?: string;
  payment_method?: {
    id?: string;
    type?: string;
    installments?: number;
    qr_code?: string;
    qr_code_base64?: string;
  };
}

interface MpOrder {
  id: string;
  status: string;
  status_detail?: string;
  external_reference?: string;
  transactions?: { payments?: MpOrderTransaction[] };
}

const APPROVED_STATUSES = new Set(["processed", "approved", "accredited"]);
const REJECTED_STATUSES = new Set([
  "failed",
  "rejected",
  "canceled",
  "cancelled",
  "expired",
  "refunded",
  "charged_back",
]);

function normalizeOrderStatus(order: MpOrder): NormalizedStatus {
  const txStatus = order.transactions?.payments?.[0]?.status ?? "";
  if (APPROVED_STATUSES.has(order.status) || APPROVED_STATUSES.has(txStatus)) {
    return "approved";
  }
  if (REJECTED_STATUSES.has(order.status) || REJECTED_STATUSES.has(txStatus)) {
    return "rejected";
  }
  return "pending";
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const [firstName, ...rest] = fullName.trim().split(/\s+/);
  return { firstName, lastName: rest.join(" ") || firstName };
}

function buildPayer(params: {
  payerEmail: string;
  payerName: string;
  payerCpf: string;
}) {
  const { firstName, lastName } = splitName(params.payerName);
  return {
    email: params.payerEmail,
    first_name: firstName,
    last_name: lastName,
    identification: {
      type: "CPF",
      number: params.payerCpf.replace(/\D/g, ""),
    },
  };
}

async function postOrder(
  body: Record<string, unknown>,
  idempotencyKey: string,
  errorLabel: string,
): Promise<MpOrder> {
  const res = await fetch(MP_ORDERS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
      "X-Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Mercado Pago ${errorLabel} ${res.status}: ${errText}`);
  }

  return (await res.json()) as MpOrder;
}

export async function createPixPayment(params: {
  orderCode: string;
  amount: number;
  payerEmail: string;
  payerName: string;
  payerCpf: string;
  payerState?: string;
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

  const order = await postOrder(
    {
      type: "online",
      processing_mode: "automatic",
      total_amount: params.amount.toFixed(2),
      external_reference: params.orderCode,
      ...(params.payerState
        ? { config: { location: { state_id: `BR-${params.payerState}` } } }
        : {}),
      payer: buildPayer(params),
      transactions: {
        payments: [
          {
            amount: params.amount.toFixed(2),
            payment_method: { id: "pix", type: "bank_transfer" },
            expiration_time: "PT30M",
          },
        ],
      },
    },
    `veni-mp-pix-${params.orderCode}`,
    "Pix",
  );

  const pm = order.transactions?.payments?.[0]?.payment_method;

  return {
    provider: "mercadopago",
    providerPaymentId: order.id,
    status: normalizeOrderStatus(order),
    pixCode: pm?.qr_code || "",
    pixQrBase64: pm?.qr_code_base64,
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
  payerName: string;
  payerCpf: string;
  payerState?: string;
}): Promise<CardPaymentResult> {
  const safeInstallments = Math.min(3, Math.max(1, params.installments || 1));

  if (isDryRun() || !process.env.MP_ACCESS_TOKEN) {
    return {
      provider: "dry_run",
      providerPaymentId: `mp-card-dry-${params.orderCode}`,
      status: "approved",
      installments: safeInstallments,
    };
  }

  // Em modo real nunca aprovar sem token: o cartão precisa ser tokenizado pelo SDK do MP.
  if (!params.token) {
    throw new Error("Mercado Pago Cartão: token do cartão ausente");
  }

  if (!params.paymentMethodId) {
    throw new Error("Mercado Pago Cartão: paymentMethodId ausente");
  }

  // Orders API: issuer_id não é aceito dentro de payment_method.
  const order = await postOrder(
    {
      type: "online",
      processing_mode: "automatic",
      total_amount: params.amount.toFixed(2),
      external_reference: params.orderCode,
      ...(params.payerState
        ? { config: { location: { state_id: `BR-${params.payerState}` } } }
        : {}),
      payer: buildPayer(params),
      transactions: {
        payments: [
          {
            amount: params.amount.toFixed(2),
            payment_method: {
              id: params.paymentMethodId,
              type: "credit_card",
              token: params.token,
              installments: safeInstallments,
            },
          },
        ],
      },
    },
    `veni-mp-card-${params.orderCode}`,
    "Cartão",
  );

  return {
    provider: "mercadopago",
    providerPaymentId: order.id,
    status: normalizeOrderStatus(order),
    installments: safeInstallments,
  };
}

export async function getMercadoPagoOrder(orderId: string): Promise<{
  id: string;
  status: NormalizedStatus;
  external_reference?: string;
} | null> {
  if (!process.env.MP_ACCESS_TOKEN) return null;
  const res = await fetch(
    `${MP_ORDERS_URL}/${encodeURIComponent(orderId)}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
      },
      signal: AbortSignal.timeout(10000),
    },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as MpOrder;
  return {
    id: String(data.id),
    status: normalizeOrderStatus(data),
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
  // Mercado Pago Orders API uses alphanumeric IDs; spec requires lowercase in manifest.
  const normalizedDataId = params.dataId.toLowerCase();
  const manifest = `id:${normalizedDataId};request-id:${params.xRequestId};ts:${parts.ts};`;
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
