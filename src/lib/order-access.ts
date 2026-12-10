import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { onlyDigits } from "@/lib/commerce";
import type { OrderRecord } from "@/lib/orders-store";

const ORDER_ACCESS_COOKIE = "veni_order_access";
const COOKIE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getSigningSecret(): string {
  return (
    process.env.ORDER_ACCESS_SECRET ||
    process.env.MP_WEBHOOK_SECRET ||
    process.env.DATABASE_URL ||
    "veni-dev-order-access-secret"
  );
}

function signCode(code: string): string {
  const normalized = code.trim().toUpperCase();
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(normalized)
    .digest("hex")
    .slice(0, 24);
  return `${normalized}.${sig}`;
}

function parseSignedTokens(raw: string | undefined): Set<string> {
  const validCodes = new Set<string>();
  if (!raw) return validCodes;
  for (const token of raw.split(",")) {
    const [code, sig] = token.split(".");
    if (!code || !sig) continue;
    const expected = signCode(code);
    const actualBuf = Buffer.from(`${code.toUpperCase()}.${sig}`);
    const expectedBuf = Buffer.from(expected);
    if (
      actualBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(actualBuf, expectedBuf)
    ) {
      validCodes.add(code.toUpperCase());
    }
  }
  return validCodes;
}

export async function grantOrderAccessCookie(orderCode: string): Promise<void> {
  const cookieStore = await cookies();
  const existing = parseSignedTokens(
    cookieStore.get(ORDER_ACCESS_COOKIE)?.value,
  );
  existing.add(orderCode.trim().toUpperCase());
  const tokens = Array.from(existing)
    .slice(-10)
    .map((c) => signCode(c))
    .join(",");

  cookieStore.set(ORDER_ACCESS_COOKIE, tokens, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(Date.now() + COOKIE_TTL_MS),
  });
}

export async function hasOrderAccessCookie(orderCode: string): Promise<boolean> {
  const cookieStore = await cookies();
  const validCodes = parseSignedTokens(
    cookieStore.get(ORDER_ACCESS_COOKIE)?.value,
  );
  return validCodes.has(orderCode.trim().toUpperCase());
}

export async function canAccessOrder(
  order: OrderRecord,
  identity?: string | null,
): Promise<boolean> {
  // 1. Identidade explícita (e-mail ou CPF) usada em /rastrear
  const cleanIdentity = identity?.trim();
  if (cleanIdentity) {
    const emailMatch =
      order.customer.email.toLowerCase() === cleanIdentity.toLowerCase();
    const cpfDigits = onlyDigits(cleanIdentity);
    const cpfMatch =
      cpfDigits.length === 11 && order.customer.cpf === cpfDigits;
    return emailMatch || cpfMatch;
  }

  // 2. Usuário logado dono do pedido
  const currentUser = await getCurrentUser();
  if (
    currentUser &&
    currentUser.email.toLowerCase() === order.customer.email.toLowerCase()
  ) {
    return true;
  }

  // 3. Navegador que acabou de finalizar este pedido como convidado
  return hasOrderAccessCookie(order.code);
}
