"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductArt } from "@/components/commerce/ProductArt";
import { formatBRL } from "@/lib/commerce";
import type { OrderItemRecord, OrderStatus } from "@/lib/orders-store";

export interface PublicOrderData {
  code: string;
  status: OrderStatus;
  createdAt: string;
  paidAt?: string;
  productionStartedAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  customerName: string;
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
  items: OrderItemRecord[];
}

interface Props {
  initialOrder: PublicOrderData;
  dryRun: boolean;
}

export function OrderConfirmationClient({ initialOrder, dryRun }: Props) {
  const [order, setOrder] = useState<PublicOrderData>(initialOrder);
  const [copied, setCopied] = useState(false);
  const [simulating, setSimulating] = useState(false);

  const isPixPending =
    order.payment.method === "pix" && order.payment.status === "pending";

  // Polling silencioso a cada 6s enquanto aguarda confirmacao do Pix
  useEffect(() => {
    if (!isPixPending) return;
    const timer = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/orders/${order.code}`);
        if (!res.ok) return;
        const data = (await res.json()) as { order?: PublicOrderData };
        if (data.order) setOrder(data.order);
      } catch {
        // ignore transient network errors
      }
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isPixPending, order.code]);

  const handleCopyPix = async () => {
    if (!order.payment.pixCode) return;
    try {
      await navigator.clipboard.writeText(order.payment.pixCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
    }
  };

  const handleSimulatePay = async () => {
    setSimulating(true);
    try {
      const res = await fetch(`/api/orders/${order.code}/simulate-pay`, {
        method: "POST",
      });
      if (res.ok) {
        const data = (await res.json()) as { order?: PublicOrderData };
        if (data.order) setOrder(data.order);
      }
    } finally {
      setSimulating(false);
    }
  };

  const statusColor = isPixPending ? "var(--accent)" : "var(--success)";
  const statusLabel = isPixPending
    ? "Aguardando pagamento via Pix"
    : order.status === "shipped"
      ? "Pedido enviado"
      : order.status === "delivered"
        ? "Pedido entregue"
        : "Pagamento confirmado · em produção";

  const expiresFormatted = order.payment.pixExpiresAt
    ? new Date(order.payment.pixExpiresAt).toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "30 minutos";

  return (
    <main
      style={{
        maxWidth: 1040,
        margin: "0 auto",
        padding:
          "clamp(40px, 6.2vw, 80px) var(--gutter) clamp(64px, 8.7vw, 112px)",
        display: "flex",
        flexDirection: "column",
        gap: 40,
      }}
    >
      <header style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <p className="vn-eyebrow">Pedido #{order.code}</p>
        <h1 className="t-h1" style={{ margin: 0, color: "var(--ink)" }}>
          {isPixPending ? "Pedido recebido." : "Pagamento aprovado."}
        </h1>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 12px",
              border: `var(--hairline) solid ${statusColor}`,
              color: statusColor,
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 6,
                height: 6,
                borderRadius: "var(--radius-full)",
                background: statusColor,
              }}
            />
            {statusLabel}
          </span>
          <span style={{ fontSize: 14, color: "var(--stone)" }}>
            Enviamos um resumo para o seu e-mail.
          </span>
        </div>
      </header>

      {/* Pix Block */}
      {isPixPending && (
        <section
          aria-labelledby="pix-title"
          style={{
            background: "var(--surface)",
            padding: "clamp(24px, 3.2vw, 40px)",
            display: "flex",
            flexWrap: "wrap",
            gap: "32px 40px",
            alignItems: "center",
          }}
        >
          {order.payment.pixQrBase64 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`data:image/png;base64,${order.payment.pixQrBase64}`}
              alt="QR Code do Pix"
              width={200}
              height={200}
              style={{
                flex: "none",
                border: "var(--hairline) solid var(--border)",
                margin: "0 auto",
              }}
            />
          ) : (
            <div
              role="img"
              aria-label="QR Code do Pix"
              style={{
                flex: "none",
                width: 200,
                height: 200,
                background: "var(--surface)",
                border: "var(--hairline) solid var(--border)",
                position: "relative",
                margin: "0 auto",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  top: 14,
                  left: 14,
                  width: 44,
                  height: 44,
                  border: "7px solid var(--ink)",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  top: 14,
                  right: 14,
                  width: 44,
                  height: 44,
                  border: "7px solid var(--ink)",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  bottom: 14,
                  left: 14,
                  width: 44,
                  height: 44,
                  border: "7px solid var(--ink)",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  color: "var(--stone)",
                }}
              >
                QR Code Pix
              </span>
            </div>
          )}

          <div
            style={{
              flex: "1 1 340px",
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <h2
              id="pix-title"
              className="t-h3 vn-tabular"
              style={{ margin: 0, color: "var(--ink)" }}
            >
              Pague {formatBRL(order.totals.total)} com Pix
            </h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6 }}>
              Abra o app do seu banco, escolha Pix e leia o QR Code, ou copie o
              código abaixo. O desconto de 5% já está aplicado.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <label htmlFor="pix-code" className="vn-field__label">
                Pix copia e cola
              </label>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  id="pix-code"
                  readOnly
                  value={order.payment.pixCode || ""}
                  className="vn-field__input"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    background: "var(--bg)",
                    fontSize: 14,
                    textOverflow: "ellipsis",
                  }}
                />
                <button
                  type="button"
                  onClick={handleCopyPix}
                  className="vn-btn"
                  style={{ minHeight: 48, flex: "none", padding: "0 20px" }}
                >
                  {copied ? "Copiado" : "Copiar código"}
                </button>
              </div>
              <span className="vn-field__help">
                O código expira às {expiresFormatted}. Depois disso, é só gerar
                outro pelo link no seu e-mail.
              </span>
            </div>

            {dryRun && (
              <div style={{ paddingTop: 8 }}>
                <button
                  type="button"
                  disabled={simulating}
                  onClick={handleSimulatePay}
                  className="vn-btn vn-btn--secondary vn-btn--sm"
                >
                  {simulating
                    ? "Confirmando..."
                    : "Simular Pix aprovado (modo teste)"}
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      <p
        style={{
          margin: 0,
          padding: "20px 0",
          borderTop: "var(--hairline) solid var(--border)",
          borderBottom: "var(--hairline) solid var(--border)",
          fontSize: 15,
          lineHeight: 1.6,
          color: "var(--ink)",
        }}
      >
        {isPixPending
          ? "Assim que o Pix for aprovado, sua peça entra em produção (3 a 5 dias úteis). O código de rastreio chega por e-mail quando o pedido for postado."
          : "Seu pedido já entrou na fila de produção (3 a 5 dias úteis). O código de rastreio chega por e-mail assim que ele for postado."}
      </p>

      {/* Details grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(360px, 100%), 1fr))",
          gap: "40px 56px",
        }}
      >
        <section
          aria-labelledby="itens-title"
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
          <h2 id="itens-title" className="vn-eyebrow">
            Itens
          </h2>
          {order.items.map((item) => (
            <div
              key={`${item.slug}-${item.colorId}-${item.size}`}
              style={{ display: "flex", gap: 14, alignItems: "center" }}
            >
              <div style={{ flex: "none", width: 64 }}>
                <ProductArt
                  kind={item.category}
                  colorHex={item.colorHex}
                  strokeHex={item.colorStroke}
                  printHex={item.colorPrint}
                  title={item.artTitle}
                  chest={item.chestText}
                  alt={item.name}
                />
              </div>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                }}
              >
                <span
                  style={{ fontSize: 15, fontWeight: 500, color: "var(--ink)" }}
                >
                  {item.name}
                </span>
                <span style={{ fontSize: 13, color: "var(--stone)" }}>
                  {item.colorLabel} · {item.size} · {item.quantity} un.
                </span>
              </div>
              <span className="vn-tabular" style={{ fontSize: 14 }}>
                {formatBRL(item.unitPrice * item.quantity)}
              </span>
            </div>
          ))}

          <dl
            className="vn-tabular"
            style={{
              margin: 0,
              paddingTop: 16,
              borderTop: "var(--hairline) solid var(--border)",
              display: "grid",
              gridTemplateColumns: "1fr auto",
              gap: "8px 16px",
              fontSize: 14,
            }}
          >
            <dt>Subtotal</dt>
            <dd style={{ margin: 0, textAlign: "right" }}>
              {formatBRL(order.totals.subtotal)}
            </dd>

            {order.totals.couponDiscount > 0 && (
              <>
                <dt style={{ color: "var(--success)" }}>
                  Cupom ({order.totals.couponCode})
                </dt>
                <dd
                  style={{
                    margin: 0,
                    textAlign: "right",
                    color: "var(--success)",
                  }}
                >
                  − {formatBRL(order.totals.couponDiscount)}
                </dd>
              </>
            )}

            <dt>Frete · {order.shipping.methodLabel}</dt>
            <dd style={{ margin: 0, textAlign: "right" }}>
              {order.totals.shipping === 0
                ? "Grátis"
                : formatBRL(order.totals.shipping)}
            </dd>

            {order.totals.pixDiscount > 0 && (
              <>
                <dt style={{ color: "var(--success)" }}>Desconto Pix (5%)</dt>
                <dd
                  style={{
                    margin: 0,
                    textAlign: "right",
                    color: "var(--success)",
                  }}
                >
                  − {formatBRL(order.totals.pixDiscount)}
                </dd>
              </>
            )}

            <dt
              style={{
                fontWeight: 500,
                color: "var(--ink)",
                paddingTop: 8,
                borderTop: "var(--hairline) solid var(--ink)",
              }}
            >
              Total
            </dt>
            <dd
              style={{
                margin: 0,
                textAlign: "right",
                fontWeight: 500,
                color: "var(--ink)",
                paddingTop: 8,
                borderTop: "var(--hairline) solid var(--ink)",
              }}
            >
              {formatBRL(order.totals.total)}
            </dd>
          </dl>
        </section>

        <section
          aria-labelledby="entrega-title"
          style={{ display: "flex", flexDirection: "column", gap: 24 }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <h2 id="entrega-title" className="vn-eyebrow">
              Entrega
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: 15,
                lineHeight: 1.6,
                color: "var(--ink)",
              }}
            >
              {order.customerName}
              <br />
              {order.address.street}, {order.address.number}
              {order.address.complement ? ` — ${order.address.complement}` : ""}
              <br />
              {order.address.neighborhood} · {order.address.city}/
              {order.address.state} · CEP {order.address.cep}
            </p>
            <p style={{ margin: 0, fontSize: 14, color: "var(--stone)" }}>
              Frete {order.shipping.methodLabel.toLowerCase()} · chega entre{" "}
              {order.shipping.minTotalDays} e {order.shipping.maxTotalDays} dias
              úteis depois do pagamento
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <h2 className="vn-eyebrow">Pagamento</h2>
            <p style={{ margin: 0, fontSize: 15, color: "var(--ink)" }}>
              {order.payment.method === "pix"
                ? isPixPending
                  ? "Pix · aguardando confirmação"
                  : "Pix · aprovado"
                : `Cartão de crédito · ${order.payment.installments ?? 1}x sem juros`}
            </p>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "12px 24px",
              alignItems: "center",
              marginTop: 8,
            }}
          >
            <Link
              href={`/rastrear?codigo=${order.code}`}
              className="vn-btn vn-btn--secondary"
            >
              Acompanhar pedido
            </Link>
            <Link href="/" className="vn-btn vn-btn--ghost">
              Continuar comprando
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
