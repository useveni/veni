import { COUPONS, STORE_CONFIG, STORE_RULES, type Product } from "@/data/catalog";

const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatBRL(value: number): string {
  return brlFormatter.format(value);
}

/** Desconto Pix de 5% sobre subtotal de produtos, arredondado para baixo ao centavo */
export function calcPixDiscount(productsSubtotal: number): number {
  const rawCents = productsSubtotal * STORE_RULES.pixDiscountRate * 100;
  return Math.floor(rawCents + 1e-9) / 100;
}

/** Preco de um item no Pix (arredondado para baixo ao centavo: 139,90 -> 132,90) */
export function calcPixUnitPrice(price: number): number {
  const discountedCents = Math.floor(
    price * (1 - STORE_RULES.pixDiscountRate) * 100 + 1e-9,
  );
  return discountedCents / 100;
}

/** Parcela estimada em 3x sem juros, arredondada ao centavo mais proximo */
export function calcInstallment(
  total: number,
  installments = STORE_RULES.maxInstallmentsNoInterest,
): number {
  return Math.round((total / installments) * 100) / 100;
}

export function getProductMetaLine(product: Product): string {
  const primaryColor = product.colors[0]?.label;
  if (product.category === "quadros") {
    return `Pôster ${product.format ?? "A3 · 29,7 × 42 cm"}`;
  }
  const kindLabel = product.category === "oversized" ? "Oversized" : "Regular";
  const parts = [kindLabel, product.gsm, primaryColor].filter(Boolean);
  return parts.join(" · ");
}

export function getProductPixSummary(price: number): string {
  const pix = formatBRL(calcPixUnitPrice(price));
  const inst = formatBRL(calcInstallment(price));
  return `${pix} no Pix · 3x de ${inst}`;
}

export function calcFreeShippingProgress(subtotal: number) {
  const threshold = STORE_RULES.freeShippingThreshold;
  const remaining = Math.max(0, Math.round((threshold - subtotal) * 100) / 100);
  const percent = Math.min(100, (subtotal / threshold) * 100);
  return {
    unlocked: remaining === 0 && subtotal > 0,
    remaining,
    percent: Number(percent.toFixed(1)),
    text:
      remaining > 0
        ? `Faltam ${formatBRL(remaining)} para frete grátis`
        : "Frete grátis liberado",
  };
}

export interface OrderTotalsInput {
  subtotal: number;
  shippingBase: number;
  paymentMethod: "pix" | "card";
  couponCode?: string | null;
}

export interface OrderTotals {
  subtotal: number;
  couponDiscount: number;
  shipping: number;
  freeShippingApplied: boolean;
  pixDiscount: number;
  totalPix: number;
  totalCard: number;
  total: number;
  installment3x: number;
}

export function calculateOrderTotals({
  subtotal,
  shippingBase,
  paymentMethod,
  couponCode,
}: OrderTotalsInput): OrderTotals {
  const normalizedCoupon = couponCode?.trim().toUpperCase() ?? "";
  const coupon = normalizedCoupon ? COUPONS[normalizedCoupon] : undefined;
  const couponDiscount = coupon
    ? Math.floor(subtotal * coupon.rate * 100 + 1e-9) / 100
    : 0;

  const subtotalAfterCoupon = Math.max(
    0,
    Math.round((subtotal - couponDiscount) * 100) / 100,
  );

  // Regra de negocio: frete gratis a partir de R$ 249,00 de subtotal de produtos (antes do desconto Pix)
  const freeShippingApplied =
    subtotalAfterCoupon >= STORE_RULES.freeShippingThreshold;
  const shipping = freeShippingApplied ? 0 : shippingBase;

  const pixDiscount = calcPixDiscount(subtotalAfterCoupon);
  const totalPix =
    Math.round((subtotalAfterCoupon - pixDiscount + shipping) * 100) / 100;
  const totalCard = Math.round((subtotalAfterCoupon + shipping) * 100) / 100;
  const total = paymentMethod === "pix" ? totalPix : totalCard;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    couponDiscount,
    shipping,
    freeShippingApplied,
    pixDiscount: paymentMethod === "pix" ? pixDiscount : 0,
    totalPix,
    totalCard,
    total,
    installment3x: calcInstallment(totalCard),
  };
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

export function formatCEP(value: string): string {
  const digits = onlyDigits(value).slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function formatCPF(value: string): string {
  const d = onlyDigits(value).slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

export function formatPhone(value: string): string {
  const d = onlyDigits(value).slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10)
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function isValidCPF(cpf: string): boolean {
  const d = onlyDigits(cpf);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += Number(d[i]) * (10 - i);
  let check = (sum * 10) % 11;
  if (check === 10) check = 0;
  if (check !== Number(d[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) sum += Number(d[i]) * (11 - i);
  check = (sum * 10) % 11;
  if (check === 10) check = 0;
  return check === Number(d[10]);
}

export function getWhatsAppUrl(message: string): string {
  const phone = onlyDigits(STORE_CONFIG.whatsappNumber);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
