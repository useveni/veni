"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCart } from "@/components/commerce/CartProvider";
import {
  MercadoPagoCardBrick,
  type CardBrickSubmitData,
} from "@/components/commerce/MercadoPagoCardBrick";
import { ProductArt } from "@/components/commerce/ProductArt";
import { CheckoutHeader } from "@/components/layout/CheckoutHeader";
import { STORE_RULES, getProductBySlug } from "@/data/catalog";
import {
  calculateOrderTotals,
  formatBRL,
  formatCEP,
  formatCPF,
  formatPhone,
  isValidCPF,
  onlyDigits,
} from "@/lib/commerce";
import type { ShippingOption } from "@/lib/youdraw";

const DEFAULT_SHIPPING_OPTIONS: ShippingOption[] = [
  {
    id: STORE_RULES.defaultShippingStandard.id,
    label: STORE_RULES.defaultShippingStandard.label,
    price: STORE_RULES.defaultShippingStandard.price,
    minTotalDays: STORE_RULES.defaultShippingStandard.minTotalDays,
    maxTotalDays: STORE_RULES.defaultShippingStandard.maxTotalDays,
    carrier: "Correios PAC",
    etaText: `Chega entre ${STORE_RULES.defaultShippingStandard.minTotalDays} e ${STORE_RULES.defaultShippingStandard.maxTotalDays} dias úteis`,
  },
  {
    id: STORE_RULES.defaultShippingExpress.id,
    label: STORE_RULES.defaultShippingExpress.label,
    price: STORE_RULES.defaultShippingExpress.price,
    minTotalDays: STORE_RULES.defaultShippingExpress.minTotalDays,
    maxTotalDays: STORE_RULES.defaultShippingExpress.maxTotalDays,
    carrier: "Sedex",
    etaText: `Chega entre ${STORE_RULES.defaultShippingExpress.minTotalDays} e ${STORE_RULES.defaultShippingExpress.maxTotalDays} dias úteis`,
  },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, hydrated, subtotal, couponCode, clearCart } = useCart();

  // Customer fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [whatsapp, setWhatsapp] = useState("");

  // Address fields
  const [cep, setCep] = useState("");
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [complement, setComplement] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [stateUf, setStateUf] = useState("");
  const [cepLoading, setCepLoading] = useState(false);

  // Shipping & payment
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>(
    DEFAULT_SHIPPING_OPTIONS,
  );
  const [shippingMethodId, setShippingMethodId] = useState("padrao");
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "card">("pix");
  const [installments, setInstallments] = useState(1);

  // UI state
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mpPublicKey, setMpPublicKey] = useState(
    process.env.NEXT_PUBLIC_MP_PUBLIC_KEY || "",
  );

  useEffect(() => {
    if (mpPublicKey) return;
    fetch("/api/config/payments")
      .then((r) => r.json())
      .then((d: { mpPublicKey?: string }) => {
        if (d.mpPublicKey) setMpPublicKey(d.mpPublicKey);
      })
      .catch(() => {
        // keep fallback
      });
  }, [mpPublicKey]);

  // Auto-fill customer info and saved address when logged in
  useEffect(() => {
    fetch("/api/account/me")
      .then((r) => r.json())
      .then(
        (d: {
          user?: {
            email?: string;
            name?: string | null;
            cpf?: string | null;
            whatsapp?: string | null;
            address?: {
              cep: string;
              street: string;
              number: string;
              complement?: string;
              neighborhood: string;
              city: string;
              state: string;
            } | null;
          } | null;
        }) => {
          if (!d.user) return;
          if (d.user.name) setName((cur) => cur || d.user!.name!);
          if (d.user.email) setEmail((cur) => cur || d.user!.email!);
          if (d.user.cpf) setCpf((cur) => cur || formatCPF(d.user!.cpf!));
          if (d.user.whatsapp)
            setWhatsapp((cur) => cur || formatPhone(d.user!.whatsapp!));
          if (d.user.address) {
            const addr = d.user.address;
            setCep((cur) => cur || formatCEP(addr.cep));
            setStreet((cur) => cur || addr.street);
            setNumber((cur) => cur || addr.number);
            if (addr.complement) setComplement((cur) => cur || addr.complement!);
            setNeighborhood((cur) => cur || addr.neighborhood);
            setCity((cur) => cur || addr.city);
            setStateUf((cur) => cur || addr.state);
          }
        },
      )
      .catch(() => {});
  }, []);

  const detailedItems = useMemo(() => {
    return items
      .map((item) => {
        const product = getProductBySlug(item.slug);
        if (!product) return null;
        const color =
          product.colors.find((c) => c.id === item.colorId) ?? product.colors[0];
        return { item, product, color };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [items]);

  const activeShipping =
    shippingOptions.find((o) => o.id === shippingMethodId) ?? shippingOptions[0];

  const totals = calculateOrderTotals({
    subtotal,
    shippingBase: activeShipping.price,
    paymentMethod,
    couponCode,
  });

  // Lookup ViaCEP + shipping quote automatically when 8 digits are entered
  useEffect(() => {
    const digits = onlyDigits(cep);
    if (digits.length !== 8) return;

    let cancelled = false;
    setCepLoading(true);

    Promise.allSettled([
      fetch(`https://viacep.com.br/ws/${digits}/json/`).then((r) => r.json()),
      fetch("/api/shipping/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cep: digits,
          items: items.map((i) => ({ quantity: i.quantity })),
        }),
      }).then((r) => r.json()),
    ])
      .then(([viaCepRes, quoteRes]) => {
        if (cancelled) return;
        if (viaCepRes.status === "fulfilled" && !viaCepRes.value?.erro) {
          const v = viaCepRes.value as {
            logradouro?: string;
            bairro?: string;
            localidade?: string;
            uf?: string;
          };
          if (v.logradouro) setStreet(v.logradouro);
          if (v.bairro) setNeighborhood(v.bairro);
          if (v.localidade) setCity(v.localidade);
          if (v.uf) setStateUf(v.uf);
        }
        if (
          quoteRes.status === "fulfilled" &&
          Array.isArray(quoteRes.value?.options) &&
          quoteRes.value.options.length > 0
        ) {
          setShippingOptions(quoteRes.value.options as ShippingOption[]);
        }
      })
      .finally(() => {
        if (!cancelled) setCepLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [cep, items]);

  const submitOrder = async (cardData?: CardBrickSubmitData) => {
    setErrorMsg(null);

    if (!name.trim() || !email.trim() || onlyDigits(whatsapp).length < 10) {
      setErrorMsg("Preencha seu nome, e-mail e WhatsApp antes de finalizar.");
      return;
    }
    if (!isValidCPF(cpf)) {
      setErrorMsg("Confira o CPF informado. Ele precisa ter 11 dígitos válidos.");
      return;
    }
    if (
      onlyDigits(cep).length !== 8 ||
      !street.trim() ||
      !number.trim() ||
      !neighborhood.trim() ||
      !city.trim() ||
      stateUf.trim().length !== 2
    ) {
      setErrorMsg("Preencha o endereço completo de entrega (CEP, rua, número, bairro, cidade e UF).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            name,
            email,
            cpf: onlyDigits(cpf),
            whatsapp: onlyDigits(whatsapp),
          },
          address: {
            cep: onlyDigits(cep),
            street,
            number,
            complement,
            neighborhood,
            city,
            state: stateUf.trim().toUpperCase(),
          },
          shippingMethodId,
          paymentMethod,
          card:
            paymentMethod === "card"
              ? cardData ?? { installments }
              : undefined,
          couponCode,
          items: items.map((i) => ({
            slug: i.slug,
            colorId: i.colorId,
            size: i.size,
            quantity: i.quantity,
          })),
        }),
      });

      const data = (await res.json()) as {
        order?: { code: string };
        error?: string;
      };

      if (!res.ok || !data.order) {
        setErrorMsg(
          data.error || "Não foi possível finalizar o pedido. Tente novamente.",
        );
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(`/pedido/${data.order.code}`);
    } catch {
      setErrorMsg("Falha na comunicação com o servidor. Tente novamente.");
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (paymentMethod === "card" && mpPublicKey) return;
    await submitOrder();
  };

  if (hydrated && detailedItems.length === 0) {
    return (
      <>
        <CheckoutHeader />
        <main
          className="vn-container"
          style={{
            paddingTop: 72,
            paddingBottom: 96,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 20,
          }}
        >
          <h1 className="t-h1" style={{ margin: 0, color: "var(--ink)" }}>
            Sua sacola está vazia.
          </h1>
          <p style={{ margin: 0, fontSize: 16, color: "var(--stone)" }}>
            Escolha suas peças antes de finalizar a compra.
          </p>
          <Link href="/colecao/advento" className="vn-btn">
            Ver a coleção
          </Link>
        </main>
      </>
    );
  }

  const altPaymentNote =
    paymentMethod === "pix"
      ? `ou ${formatBRL(totals.totalCard)} em até 3x de ${formatBRL(totals.installment3x)} no cartão`
      : `em até 3x de ${formatBRL(totals.installment3x)} sem juros`;

  return (
    <>
      <CheckoutHeader />

      {/* Mobile collapsible summary */}
      <div className="vn-checkout-mobile-summary">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((v) => !v)}
          aria-expanded={mobileSummaryOpen}
          style={{
            width: "100%",
            minHeight: 56,
            padding: "0 20px",
            border: 0,
            background: "transparent",
            color: "var(--ink)",
            fontFamily: "var(--font-sans)",
            fontSize: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: "pointer",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            Resumo do pedido{" "}
            <span aria-hidden="true">{mobileSummaryOpen ? "−" : "+"}</span>
          </span>
          <span
            className="vn-tabular"
            style={{ fontSize: 16, fontWeight: 500 }}
          >
            {formatBRL(totals.total)}
          </span>
        </button>

        {mobileSummaryOpen && (
          <div
            style={{
              padding: "0 20px 20px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            {detailedItems.map(({ item, product, color }) => (
              <div
                key={item.key}
                style={{ display: "flex", gap: 12, alignItems: "center" }}
              >
                <div style={{ flex: "none", width: 48 }}>
                  <ProductArt
                    kind={product.category}
                    colorHex={color.hex}
                    strokeHex={color.stroke}
                    printHex={color.print}
                    title={product.artTitle}
                    chest={product.chestText}
                    alt={product.name}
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
                    {product.name}
                  </span>
                  <span style={{ fontSize: 12, color: "var(--stone)" }}>
                    {color.label} · {item.size} · {item.quantity} un.
                  </span>
                </div>
                <span className="vn-tabular" style={{ fontSize: 14 }}>
                  {formatBRL(product.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <main className="vn-checkout-grid">
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column" }}
        >
          <h1
            className="t-h2"
            style={{ margin: "0 0 28px", color: "var(--ink)" }}
          >
            Finalizar compra
          </h1>

          {errorMsg && (
            <div
              role="alert"
              style={{
                marginBottom: 24,
                padding: "14px 16px",
                border: "var(--hairline) solid var(--accent)",
                background: "var(--surface)",
                color: "var(--accent)",
                fontSize: 14,
              }}
            >
              {errorMsg}
            </div>
          )}

          {/* 1. Seus dados */}
          <fieldset
            style={{
              border: 0,
              borderTop: "var(--hairline) solid var(--border)",
              margin: 0,
              padding: "28px 0 36px",
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            <legend
              style={{
                width: "100%",
                padding: 0,
                marginBottom: 4,
                display: "flex",
                alignItems: "baseline",
                gap: 12,
                fontSize: 18,
                fontWeight: 500,
                color: "var(--ink)",
              }}
            >
              <span
                className="vn-tabular"
                style={{ fontSize: 13, color: "var(--stone)" }}
              >
                1
              </span>
              Seus dados
            </legend>

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(min(240px, 100%), 1fr))",
                gap: "20px 16px",
              }}
            >
              <div className="vn-field" style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="nome" className="vn-field__label">
                  Nome completo
                </label>
                <input
                  id="nome"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="vn-field__input"
                />
              </div>

              <div className="vn-field">
                <label htmlFor="email" className="vn-field__label">
                  E-mail
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  aria-describedby="email-h"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="vn-field__input"
                />
                <span id="email-h" className="vn-field__help">
                  O rastreio chega por aqui.
                </span>
              </div>

              <div className="vn-field">
                <label htmlFor="cpf" className="vn-field__label">
                  CPF
                </label>
                <input
                  id="cpf"
                  required
                  inputMode="numeric"
                  placeholder="000.000.000-00"
                  aria-describedby="cpf-h"
                  value={cpf}
                  onChange={(e) => setCpf(formatCPF(e.target.value))}
                  className="vn-field__input"
                />
                <span id="cpf-h" className="vn-field__help">
                  Para a nota fiscal e o envio.
                </span>
              </div>

              <div className="vn-field">
                <label htmlFor="whats" className="vn-field__label">
                  WhatsApp
                </label>
                <input
                  id="whats"
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="(00) 00000-0000"
                  aria-describedby="whats-h"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(formatPhone(e.target.value))}
                  className="vn-field__input"
                />
                <span id="whats-h" className="vn-field__help">
                  Só para avisos do pedido.
                </span>
              </div>
            </div>
          </fieldset>

          {/* 2. Entrega */}
          <fieldset
            style={{
              border: 0,
              borderTop: "var(--hairline) solid var(--border)",
              margin: 0,
              padding: "28px 0 36px",
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            <legend
              style={{
                width: "100%",
                padding: 0,
                marginBottom: 4,
                display: "flex",
                alignItems: "baseline",
                gap: 12,
                fontSize: 18,
                fontWeight: 500,
                color: "var(--ink)",
              }}
            >
              <span
                className="vn-tabular"
                style={{ fontSize: 13, color: "var(--stone)" }}
              >
                2
              </span>
              Entrega
            </legend>

            <div className="vn-addr-grid">
              <div className="vn-field vn-span-2">
                <label htmlFor="cep" className="vn-field__label">
                  CEP
                </label>
                <input
                  id="cep"
                  required
                  inputMode="numeric"
                  autoComplete="postal-code"
                  placeholder="00000-000"
                  aria-describedby="cep-h"
                  value={cep}
                  onChange={(e) => setCep(formatCEP(e.target.value))}
                  className="vn-field__input"
                />
                <span id="cep-h" className="vn-field__help">
                  {cepLoading
                    ? "Buscando endereço..."
                    : "Preenche o endereço sozinho."}
                </span>
              </div>

              <div className="vn-field vn-span-4">
                <label htmlFor="rua" className="vn-field__label">
                  Rua
                </label>
                <input
                  id="rua"
                  required
                  autoComplete="address-line1"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="vn-field__input"
                />
              </div>

              <div className="vn-field vn-span-2 vn-span-num-mobile">
                <label htmlFor="num" className="vn-field__label">
                  Número
                </label>
                <input
                  id="num"
                  required
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  className="vn-field__input"
                />
              </div>

              <div className="vn-field vn-span-4 vn-span-comp-mobile">
                <label htmlFor="comp" className="vn-field__label">
                  Complemento{" "}
                  <span className="vn-field__optional">(opcional)</span>
                </label>
                <input
                  id="comp"
                  autoComplete="address-line2"
                  value={complement}
                  onChange={(e) => setComplement(e.target.value)}
                  className="vn-field__input"
                />
              </div>

              <div className="vn-field vn-span-3">
                <label htmlFor="bairro" className="vn-field__label">
                  Bairro
                </label>
                <input
                  id="bairro"
                  required
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  className="vn-field__input"
                />
              </div>

              <div className="vn-field vn-span-2">
                <label htmlFor="cidade" className="vn-field__label">
                  Cidade
                </label>
                <input
                  id="cidade"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="vn-field__input"
                />
              </div>

              <div className="vn-field">
                <label htmlFor="uf" className="vn-field__label">
                  UF
                </label>
                <input
                  id="uf"
                  required
                  maxLength={2}
                  placeholder="SP"
                  value={stateUf}
                  onChange={(e) => setStateUf(e.target.value.toUpperCase())}
                  className="vn-field__input"
                />
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="Frete"
              style={{ display: "flex", flexDirection: "column", gap: 8 }}
            >
              <p
                style={{
                  margin: "0 0 4px",
                  fontSize: 13,
                  fontWeight: 500,
                  color: "var(--ink)",
                }}
              >
                Frete
              </p>

              {shippingOptions.map((opt) => {
                const selected = opt.id === shippingMethodId;
                const priceDisplay = totals.freeShippingApplied && opt.id === "padrao"
                  ? "Grátis"
                  : formatBRL(opt.price);

                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setShippingMethodId(opt.id)}
                    style={{
                      minHeight: 60,
                      padding: "12px 16px",
                      border: `var(--hairline) solid ${
                        selected ? "var(--ink)" : "var(--border-strong)"
                      }`,
                      background: selected ? "var(--surface)" : "transparent",
                      color: "var(--ink)",
                      fontFamily: "var(--font-sans)",
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        flex: "none",
                        width: 16,
                        height: 16,
                        borderRadius: "var(--radius-full)",
                        border: `var(--hairline) solid ${
                          selected ? "var(--ink)" : "var(--stone)"
                        }`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {selected && (
                        <span
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: "var(--radius-full)",
                            background: "var(--ink)",
                          }}
                        />
                      )}
                    </span>
                    <span
                      style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                      }}
                    >
                      <span style={{ fontSize: 14, fontWeight: 500 }}>
                        {opt.label}
                      </span>
                      <span style={{ fontSize: 13, color: "var(--stone)" }}>
                        {opt.etaText}
                      </span>
                    </span>
                    <span
                      className="vn-tabular"
                      style={{
                        fontSize: 14,
                        fontWeight: 500,
                        color:
                          priceDisplay === "Grátis"
                            ? "var(--success)"
                            : "var(--ink)",
                      }}
                    >
                      {priceDisplay}
                    </span>
                  </button>
                );
              })}

              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: 12,
                  lineHeight: 1.4,
                  color: "var(--stone)",
                }}
              >
                Os prazos já somam produção (3 a 5 dias úteis) e transporte.
              </p>
            </div>
          </fieldset>

          {/* 3. Pagamento */}
          <fieldset
            style={{
              border: 0,
              borderTop: "var(--hairline) solid var(--border)",
              margin: 0,
              padding: "28px 0 32px",
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            <legend
              style={{
                width: "100%",
                padding: 0,
                marginBottom: 4,
                display: "flex",
                alignItems: "baseline",
                gap: 12,
                fontSize: 18,
                fontWeight: 500,
                color: "var(--ink)",
              }}
            >
              <span
                className="vn-tabular"
                style={{ fontSize: 13, color: "var(--stone)" }}
              >
                3
              </span>
              Pagamento
            </legend>

            <div
              role="tablist"
              aria-label="Forma de pagamento"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                border: "var(--hairline) solid var(--ink)",
              }}
            >
              {[
                { id: "pix" as const, label: "Pix", note: "5% OFF · aprovação na hora" },
                {
                  id: "card" as const,
                  label: "Cartão de crédito",
                  note: "Até 3x sem juros",
                },
              ].map((tab) => {
                const active = paymentMethod === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setPaymentMethod(tab.id)}
                    style={{
                      minHeight: 64,
                      padding: "10px 14px",
                      border: 0,
                      background: active ? "var(--ink)" : "transparent",
                      color: active ? "var(--on-ink)" : "var(--ink)",
                      fontFamily: "var(--font-sans)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      justifyContent: "center",
                      gap: 2,
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    <span style={{ fontSize: 14, fontWeight: 500 }}>
                      {tab.label}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        color: active ? "var(--on-ink)" : "var(--stone)",
                        opacity: active ? 0.85 : 1,
                      }}
                    >
                      {tab.note}
                    </span>
                  </button>
                );
              })}
            </div>

            {paymentMethod === "pix" ? (
              <>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>
                  O QR Code e o código copia e cola aparecem logo depois que
                  você finalizar. A aprovação é na hora e o pedido entra em
                  produção.
                </p>
                <div
                  id="paymentBrick_container"
                  style={{
                    minHeight: 80,
                    border: "var(--hairline) dashed var(--stone)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                    padding: 16,
                    textAlign: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: "var(--ink)",
                    }}
                  >
                    Mercado Pago · Pix instantâneo
                  </span>
                  <span style={{ fontSize: 12, color: "var(--stone)" }}>
                    Desconto de 5% sobre os produtos aplicado automaticamente
                  </span>
                </div>
              </>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {!mpPublicKey && (
                  <div className="vn-field">
                    <label htmlFor="parcelas" className="vn-field__label">
                      Parcelamento
                    </label>
                    <select
                      id="parcelas"
                      value={installments}
                      onChange={(e) => setInstallments(Number(e.target.value))}
                      className="vn-field__input"
                    >
                      <option value={1}>
                        1x de {formatBRL(totals.totalCard)} sem juros
                      </option>
                      <option value={2}>
                        2x de {formatBRL(totals.totalCard / 2)} sem juros
                      </option>
                      <option value={3}>
                        3x de {formatBRL(totals.installment3x)} sem juros
                      </option>
                    </select>
                  </div>
                )}

                {mpPublicKey ? (
                  <MercadoPagoCardBrick
                    publicKey={mpPublicKey}
                    amount={totals.totalCard}
                    payerEmail={email}
                    payerCpf={cpf}
                    onSubmit={submitOrder}
                    onError={(msg) => setErrorMsg(msg)}
                  />
                ) : (
                  <div
                    id="cardPaymentBrick_container"
                    style={{
                      minHeight: 160,
                      border: "var(--hairline) dashed var(--stone)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      padding: 20,
                      textAlign: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 500,
                        color: "var(--ink)",
                      }}
                    >
                      Mercado Pago Bricks · Cartão de crédito
                    </span>
                    <span style={{ fontSize: 12, color: "var(--stone)" }}>
                      Ambiente de teste ativo (MP_DRY_RUN): finalize para simular a aprovação.
                    </span>
                  </div>
                )}
              </div>
            )}
          </fieldset>

          {!(paymentMethod === "card" && mpPublicKey) && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <button
                type="submit"
                disabled={submitting}
                className="vn-btn vn-btn--lg vn-btn--block vn-tabular"
            >
              {submitting
                ? "Processando pedido..."
                : `Finalizar pedido · ${formatBRL(totals.total)}`}
            </button>
            <p
              style={{
                margin: 0,
                fontSize: 12,
                lineHeight: 1.5,
                color: "var(--stone)",
              }}
            >
              Ao finalizar, você concorda com a nossa{" "}
              <Link href="/privacidade">Política de privacidade</Link> e com a{" "}
              <Link href="/trocas">Política de trocas</Link>.
            </p>
          </div>
          )}
        </form>

        {/* Desktop sticky summary */}
        <aside
          aria-labelledby="resumo-desktop"
          className="vn-checkout-desktop-summary"
        >
          <h2
            id="resumo-desktop"
            className="t-h3"
            style={{ margin: 0, color: "var(--ink)" }}
          >
            Resumo do pedido
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {detailedItems.map(({ item, product, color }) => (
              <div
                key={item.key}
                style={{ display: "flex", gap: 14, alignItems: "center" }}
              >
                <div style={{ flex: "none", width: 64 }}>
                  <ProductArt
                    kind={product.category}
                    colorHex={color.hex}
                    strokeHex={color.stroke}
                    printHex={color.print}
                    title={product.artTitle}
                    chest={product.chestText}
                    alt={product.name}
                  />
                </div>
                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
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
                    {product.name}
                  </span>
                  <span style={{ fontSize: 13, color: "var(--stone)" }}>
                    {color.label} · {item.size} · {item.quantity} un.
                  </span>
                </div>
                <span
                  className="vn-tabular"
                  style={{ fontSize: 14, color: "var(--ink)" }}
                >
                  {formatBRL(product.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <dl
            className="vn-tabular"
            style={{
              margin: 0,
              paddingTop: 16,
              borderTop: "var(--hairline) solid var(--border)",
              display: "grid",
              gridTemplateColumns: "1fr auto",
              gap: "10px 16px",
              fontSize: 14,
            }}
          >
            <dt>Subtotal</dt>
            <dd style={{ margin: 0, textAlign: "right" }}>
              {formatBRL(totals.subtotal)}
            </dd>

            {totals.couponDiscount > 0 && (
              <>
                <dt style={{ color: "var(--success)" }}>
                  Cupom ({couponCode})
                </dt>
                <dd
                  style={{
                    margin: 0,
                    textAlign: "right",
                    color: "var(--success)",
                  }}
                >
                  − {formatBRL(totals.couponDiscount)}
                </dd>
              </>
            )}

            <dt>Frete · {activeShipping.label}</dt>
            <dd
              style={{
                margin: 0,
                textAlign: "right",
                color:
                  totals.shipping === 0 ? "var(--success)" : "var(--text)",
              }}
            >
              {totals.shipping === 0 ? "Grátis" : formatBRL(totals.shipping)}
            </dd>

            {paymentMethod === "pix" && totals.pixDiscount > 0 && (
              <>
                <dt style={{ color: "var(--success)" }}>Desconto Pix (5%)</dt>
                <dd
                  style={{
                    margin: 0,
                    textAlign: "right",
                    color: "var(--success)",
                  }}
                >
                  − {formatBRL(totals.pixDiscount)}
                </dd>
              </>
            )}
          </dl>

          <div
            className="vn-tabular"
            style={{
              paddingTop: 16,
              borderTop: "var(--hairline) solid var(--ink)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
            }}
          >
            <span
              style={{ fontSize: 15, fontWeight: 500, color: "var(--ink)" }}
            >
              Total
            </span>
            <span
              style={{ fontSize: 24, fontWeight: 500, color: "var(--ink)" }}
            >
              {formatBRL(totals.total)}
            </span>
          </div>

          <p
            className="vn-tabular"
            style={{
              margin: "-8px 0 0",
              fontSize: 13,
              lineHeight: 1.45,
              color: "var(--stone)",
              textAlign: "right",
            }}
          >
            {altPaymentNote}
          </p>

          <p
            style={{
              margin: 0,
              paddingTop: 16,
              borderTop: "var(--hairline) solid var(--border)",
              fontSize: 13,
              lineHeight: 1.5,
              color: "var(--text)",
            }}
          >
            Primeira troca simples em até 7 dias depois de receber.
          </p>
        </aside>
      </main>
    </>
  );
}
