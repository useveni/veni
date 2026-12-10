#!/usr/bin/env node
import crypto from "node:crypto";

const [, , orderCode, eventKind = "shipped"] = process.argv;
const secret = process.env.YOUDRAW_WEBHOOK_SECRET;
const url =
  process.env.YOUDRAW_WEBHOOK_URL ||
  "https://dev.useveni.com.br/api/webhooks/youdraw";

if (!orderCode || !secret) {
  console.error(
    "Uso: YOUDRAW_WEBHOOK_SECRET=whsec_... node scripts/simulate-youdraw-webhook.mjs <VN-1048> [in_production|shipped|delivered]",
  );
  process.exit(1);
}

const isTracking = eventKind === "shipped";
const type = isTracking ? "order.tracking_updated" : "order.status_changed";
const nowIso = new Date().toISOString();
const deliveryId = crypto.randomUUID();
const timestamp = String(Math.floor(Date.now() / 1000));

const tracking = isTracking
  ? {
      tracking_code: "JT880123456789BR",
      carrier: "J&T Express",
      provider: "youdraw_shipping",
      tracking_url:
        "https://www.jtexpress.com.br/mobile/expressTracking?type=0&waybillNo=JT880123456789BR",
    }
  : undefined;

const body = JSON.stringify({
  id: deliveryId,
  type,
  api_version: "2026-09-07",
  created_at: nowIso,
  data: {
    object: "order",
    order: {
      id: `yd_sim_${orderCode.toLowerCase()}`,
      external_reference: orderCode.toUpperCase(),
      public_code: `YD-${orderCode.toUpperCase()}`,
      status: eventKind,
      channel: "api",
      shipments: tracking ? [tracking] : [],
      created_at: nowIso,
    },
    ...(tracking ? { tracking } : {}),
  },
});

const signature =
  "v1=" +
  crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest("hex");

const res = await fetch(url, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-YouDraw-Event": type,
    "X-YouDraw-Delivery": deliveryId,
    "X-YouDraw-Timestamp": timestamp,
    "X-YouDraw-Signature": signature,
  },
  body,
});

console.log(`POST ${url} [${type} / ${eventKind}] -> HTTP ${res.status}`);
console.log(await res.text());
