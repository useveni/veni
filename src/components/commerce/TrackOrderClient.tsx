"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { PublicOrderData } from "@/components/commerce/OrderConfirmationClient";
import { OrderTimeline } from "@/components/commerce/OrderTimeline";
import { ProductArt } from "@/components/commerce/ProductArt";
import { formatBRL, getWhatsAppUrl } from "@/lib/commerce";

export function TrackOrderClient() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("codigo") ?? "";

  const [code, setCode] = useState(initialCode);
  const [identity, setIdentity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<PublicOrderData | null>(null);
  const [copiedTracking, setCopiedTracking] = useState(false);

  const fetchOrder = useCallback(async (orderCode: string, userIdentity: string) => {
    const cleanCode = orderCode.trim().toUpperCase().replace(/^#/, "");
    if (!cleanCode || !userIdentity.trim()) {
      setError("Informe o número do pedido e o e-mail ou CPF usado na compra.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(cleanCode)}?identity=${encodeURIComponent(
          userIdentity.trim(),
        )}`,
      );
      const data = (await res.json()) as {
        order?: PublicOrderData;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setOrder(null);
        setError(data.error || "Pedido não encontrado.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Não foi possível consultar agora. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/account/me")
      .then((r) => r.json())
      .then((d: { user?: { email?: string } | null }) => {
        const userEmail = d.user?.email;
        if (!userEmail) return;
        setIdentity(userEmail);
        if (initialCode.trim()) {
          void fetchOrder(initialCode, userEmail);
        }
      })
      .catch(() => {});
  }, [initialCode, fetchOrder]);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    await fetchOrder(code, identity);
  };

  const handleCopyTracking = async () => {
    if (!order?.shipping.trackingCode) return;
    try {
      await navigator.clipboard.writeText(order.shipping.trackingCode);
      setCopiedTracking(true);
      window.setTimeout(() => setCopiedTracking(false), 2500);
    } catch {
      setCopiedTracking(true);
    }
  };

  const whatsUrl = getWhatsAppUrl(
    `Olá, preciso de ajuda com o pedido ${order?.code || code || ""} na Veni.`,
  );

  return (
    <main
      style={{
        maxWidth: 960,
        margin: "0 auto",
        padding:
          "clamp(40px, 6.2vw, 80px) var(--gutter) clamp(64px, 8.7vw, 112px)",
        display: "flex",
        flexDirection: "column",
        gap: 48,
      }}
    >
      <header style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <p className="vn-eyebrow">Acompanhar pedido</p>
        <h1 className="t-h1" style={{ margin: 0, color: "var(--ink)" }}>
          Onde está o seu pedido
        </h1>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, maxWidth: 520 }}>
          Digite o número do pedido que chegou no seu e-mail e o e-mail ou CPF
          usado na compra.
        </p>
      </header>

      <form
        onSubmit={handleSearch}
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(220px, 100%), 1fr))",
          gap: 16,
          alignItems: "end",
        }}
      >
        <div className="vn-field">
          <label htmlFor="cod" className="vn-field__label">
            Número do pedido
          </label>
          <input
            id="cod"
            required
            placeholder="VN-1042"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="vn-field__input"
          />
        </div>

        <div className="vn-field">
          <label htmlFor="id" className="vn-field__label">
            E-mail ou CPF
          </label>
          <input
            id="id"
            required
            placeholder="seu@email.com ou 000.000.000-00"
            value={identity}
            onChange={(e) => setIdentity(e.target.value)}
            className="vn-field__input"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="vn-btn"
          style={{ minHeight: 48 }}
        >
          {loading ? "Consultando..." : "Consultar"}
        </button>
      </form>

      <p style={{ margin: "-32px 0 0", fontSize: 12, color: "var(--stone)" }}>
        Pedido demonstrativo para consulta: <strong>VN-1042</strong> com{" "}
        <strong>exemplo@useveni.com.br</strong>.
      </p>

      {error && (
        <div
          role="alert"
          style={{
            padding: "16px 20px",
            background: "var(--surface)",
            border: "var(--hairline) solid var(--accent)",
            color: "var(--accent)",
            fontSize: 14,
          }}
        >
          {error}
        </div>
      )}

      {order && (
        <section
          aria-labelledby="status-pedido"
          style={{
            background: "var(--surface)",
            padding: "clamp(24px, 3.8vw, 48px)",
            display: "flex",
            flexDirection: "column",
            gap: 32,
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: 12,
              paddingBottom: 24,
              borderBottom: "var(--hairline) solid var(--border)",
            }}
          >
            <div>
              <p className="vn-eyebrow" style={{ marginBottom: 6 }}>
                Pedido #{order.code}
              </p>
              <h2
                id="status-pedido"
                className="t-h3"
                style={{ margin: 0, color: "var(--ink)" }}
              >
                {order.status === "delivered"
                  ? "Pedido entregue"
                  : order.status === "shipped"
                    ? "Em transporte"
                    : order.status === "in_production"
                      ? "Em produção"
                      : "Aguardando pagamento"}
              </h2>
            </div>
            <span style={{ fontSize: 14, color: "var(--stone)" }}>
              Prazo estimado: {order.shipping.minTotalDays} a{" "}
              {order.shipping.maxTotalDays} dias úteis
            </span>
          </div>

          <OrderTimeline
            status={order.status}
            createdAt={order.createdAt}
            productionStartedAt={order.productionStartedAt}
            shippedAt={order.shippedAt}
            deliveredAt={order.deliveredAt}
            etaFallback={`${order.shipping.minTotalDays}–${order.shipping.maxTotalDays} dias úteis`}
          />

          {order.shipping.trackingCode && (
            <div
              style={{
                padding: 20,
                background: "var(--bg)",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span className="vn-eyebrow">
                  {order.shipping.carrier || "Transportadora"} · Código de
                  rastreio
                </span>
                <span
                  className="vn-tabular"
                  style={{
                    fontSize: 16,
                    fontWeight: 500,
                    color: "var(--ink)",
                  }}
                >
                  {order.shipping.trackingCode}
                </span>
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={handleCopyTracking}
                  className="vn-btn vn-btn--secondary vn-btn--sm"
                >
                  {copiedTracking ? "Copiado" : "Copiar"}
                </button>
                {order.shipping.trackingUrl && (
                  <a
                    href={order.shipping.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="vn-btn vn-btn--sm"
                  >
                    Abrir rastreio
                  </a>
                )}
              </div>
            </div>
          )}

          <div
            style={{
              paddingTop: 24,
              borderTop: "var(--hairline) solid var(--border)",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <span className="vn-eyebrow">Itens do pedido</span>
            {order.items.map((item) => (
              <div
                key={`${item.slug}-${item.colorId}-${item.size}`}
                style={{ display: "flex", gap: 14, alignItems: "center" }}
              >
                <div style={{ flex: "none", width: 52 }}>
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
                    style={{
                      fontSize: 14,
                      fontWeight: 500,
                      color: "var(--ink)",
                    }}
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
          </div>

          <p style={{ margin: 0, fontSize: 14, color: "var(--stone)" }}>
            Precisa de ajuda com a entrega?{" "}
            <a href={whatsUrl} target="_blank" rel="noopener noreferrer">
              Fale no WhatsApp
            </a>
            .
          </p>
        </section>
      )}
    </main>
  );
}
