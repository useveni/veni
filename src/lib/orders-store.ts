import { promises as fs } from "node:fs";
import path from "node:path";
import { ensureSchema, getPool, isDatabaseConfigured } from "./db";

export type OrderStatus =
  | "awaiting_payment"
  | "paid"
  | "in_production"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItemRecord {
  slug: string;
  name: string;
  category: "oversized" | "regular" | "quadros";
  colorId: string;
  colorLabel: string;
  colorHex: string;
  colorStroke: string;
  colorPrint: string;
  artTitle: string;
  chestText: string;
  size: string;
  youdrawSku?: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderRecord {
  code: string;
  status: OrderStatus;
  createdAt: string;
  paidAt?: string;
  productionStartedAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  customer: {
    name: string;
    email: string;
    cpf: string;
    whatsapp: string;
  };
  address: {
    cep: string;
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
  };
  shipping: {
    methodId: string;
    methodLabel: string;
    price: number;
    minTotalDays: number;
    maxTotalDays: number;
    carrier?: string;
    trackingCode?: string;
    trackingUrl?: string;
  };
  payment: {
    method: "pix" | "card";
    provider: "mercadopago" | "dry_run";
    providerPaymentId?: string;
    status: "pending" | "approved" | "rejected" | "expired";
    installments?: number;
    pixCode?: string;
    pixQrBase64?: string;
    pixExpiresAt?: string;
  };
  totals: {
    subtotal: number;
    couponCode?: string;
    couponDiscount: number;
    shipping: number;
    pixDiscount: number;
    total: number;
  };
  fulfillment?: {
    provider: "youdraw" | "dry_run";
    youdrawOrderId?: string;
    idempotencyKey?: string;
    dispatchedAt?: string;
    lastStatus?: string;
  };
  items: OrderItemRecord[];
}

interface StoreFile {
  lastSequence: number;
  orders: OrderRecord[];
  processedDeliveries: string[];
  waitlist: { slug: string; email: string; createdAt: string }[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "orders.json");

const SEED_ORDER: OrderRecord = {
  code: "VN-1042",
  status: "shipped",
  createdAt: "2026-10-14T15:20:00.000Z",
  paidAt: "2026-10-14T15:21:00.000Z",
  productionStartedAt: "2026-10-15T11:00:00.000Z",
  shippedAt: "2026-10-18T19:40:00.000Z",
  customer: {
    name: "Cliente exemplo",
    email: "exemplo@useveni.com.br",
    cpf: "12345678909",
    whatsapp: "11999990000",
  },
  address: {
    cep: "01310-100",
    street: "Av. Paulista",
    number: "1000",
    complement: "Apto 42",
    neighborhood: "Bela Vista",
    city: "São Paulo",
    state: "SP",
  },
  shipping: {
    methodId: "padrao",
    methodLabel: "Padrão",
    price: 18.9,
    minTotalDays: 7,
    maxTotalDays: 10,
    carrier: "Correios PAC",
    trackingCode: "BR123456789BR",
    trackingUrl: "https://rastreamento.correios.com.br/",
  },
  payment: {
    method: "pix",
    provider: "dry_run",
    providerPaymentId: "dry-1042",
    status: "approved",
  },
  totals: {
    subtotal: 239.8,
    couponDiscount: 0,
    shipping: 18.9,
    pixDiscount: 11.99,
    total: 246.71,
  },
  fulfillment: {
    provider: "dry_run",
    youdrawOrderId: "yd-dry-1042",
    idempotencyKey: "veni-order-VN-1042",
    dispatchedAt: "2026-10-14T15:21:05.000Z",
    lastStatus: "shipped",
  },
  items: [
    {
      slug: "oversized-veni-sancte",
      name: "Oversized “Veni Sancte”",
      category: "oversized",
      colorId: "off-white",
      colorLabel: "Off-white",
      colorHex: "#F3EFE7",
      colorStroke: "#C9C2B6",
      colorPrint: "#7A2A22",
      artTitle: "Veni, Sancte",
      chestText: "VENI SANCTE",
      size: "G",
      youdrawSku: "VN-OVS-SANCTE-G",
      quantity: 1,
      unitPrice: 139.9,
    },
    {
      slug: "regular-pax",
      name: "Regular “Pax”",
      category: "regular",
      colorId: "areia",
      colorLabel: "Areia",
      colorHex: "#CFC4B0",
      colorStroke: "#B9AE98",
      colorPrint: "#1C1B19",
      artTitle: "Pax",
      chestText: "pax",
      size: "M",
      youdrawSku: "VN-REG-PAX-M",
      quantity: 1,
      unitPrice: 99.9,
    },
  ],
};

let memoryFallback: StoreFile = {
  lastSequence: 1042,
  orders: [SEED_ORDER],
  processedDeliveries: [],
  waitlist: [],
};

async function readStore(): Promise<StoreFile> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as StoreFile;
    if (!Array.isArray(parsed.orders)) throw new Error("Invalid store format");
    return parsed;
  } catch {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(
        STORE_PATH,
        JSON.stringify(memoryFallback, null, 2),
        "utf8",
      );
    } catch {
      // Read-only filesystem fallback (e.g., serverless without DB configured yet)
    }
    return structuredClone(memoryFallback);
  }
}

async function writeStore(data: StoreFile): Promise<void> {
  memoryFallback = structuredClone(data);
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(STORE_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Keep memory fallback on read-only environments
  }
}

async function ensureSeedOrderInDb(): Promise<void> {
  await ensureSchema();
  const pool = getPool();
  await pool.query(
    `INSERT INTO orders (code, status, created_at, payload)
     VALUES ($1, $2, $3, $4::jsonb)
     ON CONFLICT (code) DO NOTHING`,
    [
      SEED_ORDER.code,
      SEED_ORDER.status,
      SEED_ORDER.createdAt,
      JSON.stringify(SEED_ORDER),
    ],
  );
}

export async function createOrderRecord(
  input: Omit<OrderRecord, "code" | "createdAt">,
): Promise<OrderRecord> {
  if (isDatabaseConfigured()) {
    await ensureSchema();
    const pool = getPool();
    const seqRes = await pool.query<{ nextval: string }>(
      "SELECT nextval('order_code_seq')",
    );
    const code = `VN-${seqRes.rows[0].nextval}`;
    const order: OrderRecord = {
      ...input,
      code,
      createdAt: new Date().toISOString(),
    };
    await pool.query(
      `INSERT INTO orders (code, status, created_at, payload)
       VALUES ($1, $2, $3, $4::jsonb)`,
      [order.code, order.status, order.createdAt, JSON.stringify(order)],
    );
    return order;
  }

  const store = await readStore();
  const nextSeq = store.lastSequence + 1;
  const code = `VN-${nextSeq}`;
  const order: OrderRecord = {
    ...input,
    code,
    createdAt: new Date().toISOString(),
  };
  store.lastSequence = nextSeq;
  store.orders.unshift(order);
  await writeStore(store);
  return order;
}

export async function getOrderByCode(code: string): Promise<OrderRecord | null> {
  const normalized = code.trim().toUpperCase().replace(/^#/, "");
  if (isDatabaseConfigured()) {
    await ensureSeedOrderInDb();
    const pool = getPool();
    const res = await pool.query<{ payload: OrderRecord }>(
      "SELECT payload FROM orders WHERE UPPER(code) = $1 LIMIT 1",
      [normalized],
    );
    return res.rows[0]?.payload ?? null;
  }

  const store = await readStore();
  return store.orders.find((o) => o.code.toUpperCase() === normalized) ?? null;
}

export async function updateOrderRecord(
  code: string,
  updater: (current: OrderRecord) => OrderRecord,
): Promise<OrderRecord | null> {
  const normalized = code.trim().toUpperCase().replace(/^#/, "");
  if (isDatabaseConfigured()) {
    await ensureSchema();
    const pool = getPool();
    const res = await pool.query<{ payload: OrderRecord }>(
      "SELECT payload FROM orders WHERE UPPER(code) = $1 LIMIT 1",
      [normalized],
    );
    if (!res.rows[0]) return null;
    const updated = updater(res.rows[0].payload);
    await pool.query(
      `UPDATE orders
       SET status = $2, payload = $3::jsonb
       WHERE UPPER(code) = $1`,
      [normalized, updated.status, JSON.stringify(updated)],
    );
    return updated;
  }

  const store = await readStore();
  const idx = store.orders.findIndex(
    (o) => o.code.toUpperCase() === normalized,
  );
  if (idx === -1) return null;
  const updated = updater(store.orders[idx]);
  store.orders[idx] = updated;
  await writeStore(store);
  return updated;
}

export async function markDeliveryProcessed(
  deliveryId: string,
): Promise<boolean> {
  if (isDatabaseConfigured()) {
    await ensureSchema();
    const pool = getPool();
    const res = await pool.query(
      `INSERT INTO processed_deliveries (delivery_id)
       VALUES ($1)
       ON CONFLICT (delivery_id) DO NOTHING
       RETURNING delivery_id`,
      [deliveryId],
    );
    return res.rowCount !== null && res.rowCount > 0;
  }

  const store = await readStore();
  if (store.processedDeliveries.includes(deliveryId)) {
    return false;
  }
  store.processedDeliveries.push(deliveryId);
  if (store.processedDeliveries.length > 500) {
    store.processedDeliveries = store.processedDeliveries.slice(-500);
  }
  await writeStore(store);
  return true;
}

export async function addWaitlistEmail(
  slug: string,
  email: string,
): Promise<void> {
  if (isDatabaseConfigured()) {
    await ensureSchema();
    const pool = getPool();
    await pool.query(
      "INSERT INTO waitlist (slug, email) VALUES ($1, $2)",
      [slug, email.trim().toLowerCase()],
    );
    return;
  }

  const store = await readStore();
  store.waitlist.push({
    slug,
    email: email.trim().toLowerCase(),
    createdAt: new Date().toISOString(),
  });
  await writeStore(store);
}

export function sanitizeOrderForPublic(order: OrderRecord) {
  return {
    code: order.code,
    status: order.status,
    createdAt: order.createdAt,
    paidAt: order.paidAt,
    productionStartedAt: order.productionStartedAt,
    shippedAt: order.shippedAt,
    deliveredAt: order.deliveredAt,
    customerName: order.customer.name,
    address: order.address,
    shipping: order.shipping,
    payment: {
      method: order.payment.method,
      provider: order.payment.provider,
      status: order.payment.status,
      installments: order.payment.installments,
      pixCode: order.payment.pixCode,
      pixQrBase64: order.payment.pixQrBase64,
      pixExpiresAt: order.payment.pixExpiresAt,
    },
    totals: order.totals,
    items: order.items,
  };
}
