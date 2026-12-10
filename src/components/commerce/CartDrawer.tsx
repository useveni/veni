"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useCart } from "@/components/commerce/CartProvider";
import { ProductArt } from "@/components/commerce/ProductArt";
import { CloseIcon } from "@/components/ui/Icons";
import { COUPONS, PRODUCTS, getProductBySlug } from "@/data/catalog";
import {
  calcFreeShippingProgress,
  calcInstallment,
  calcPixDiscount,
  formatBRL,
} from "@/lib/commerce";

export function CartDrawer() {
  const {
    items,
    totalCount,
    subtotal,
    couponCode,
    couponError,
    drawerOpen,
    closeDrawer,
    addItem,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponOpen, setCouponOpen] = useState(false);
  const [couponInput, setCouponInput] = useState("");

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen, closeDrawer]);

  if (!drawerOpen) return null;

  const couponObj = couponCode ? COUPONS[couponCode] : undefined;
  const couponDiscount = couponObj
    ? Math.floor(subtotal * couponObj.rate * 100 + 1e-9) / 100
    : 0;
  const subtotalAfterCoupon = Math.max(
    0,
    Math.round((subtotal - couponDiscount) * 100) / 100,
  );

  const freeShipping = calcFreeShippingProgress(subtotalAfterCoupon);
  const pixDiscount = calcPixDiscount(subtotalAfterCoupon);
  const pixSubtotal =
    Math.round((subtotalAfterCoupon - pixDiscount) * 100) / 100;

  // Sugestao "Leve junto": primeiro produto disponivel fora da sacola (priorizando Quadro Lumen)
  const inCartSlugs = new Set(items.map((i) => i.slug));
  const upsell =
    PRODUCTS.find((p) => p.slug === "quadro-lumen" && !inCartSlugs.has(p.slug)) ??
    PRODUCTS.find((p) => !p.soldOut && !inCartSlugs.has(p.slug));

  const handleCouponSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (applyCoupon(couponInput)) {
      setCouponInput("");
    }
  };

  return (
    <>
      <div className="vn-scrim" onClick={closeDrawer} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="sacola-title"
        className="vn-drawer"
      >
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "var(--hairline) solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h2
            id="sacola-title"
            className="t-h3"
            style={{ margin: 0, color: "var(--ink)" }}
          >
            Sacola ({totalCount})
          </h2>
          <button
            type="button"
            className="vn-nav__icon-btn"
            aria-label="Fechar sacola"
            onClick={closeDrawer}
          >
            <CloseIcon />
          </button>
        </div>

        {items.length === 0 ? (
          <div
            style={{
              flex: 1,
              padding: "40px 24px",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              justifyContent: "center",
              gap: 16,
            }}
          >
            <p className="t-h3" style={{ margin: 0, color: "var(--ink)" }}>
              Sua sacola está vazia.
            </p>
            <p
              style={{
                margin: 0,
                fontSize: 15,
                lineHeight: 1.6,
                color: "var(--stone)",
              }}
            >
              Cada peça é produzida sob demanda no Brasil, com 5% OFF no Pix e
              frete grátis acima de R$ 249.
            </p>
            <Link
              href="/colecao/advento"
              onClick={closeDrawer}
              className="vn-btn"
              style={{ marginTop: 8 }}
            >
              Ver coleção
            </Link>
          </div>
        ) : (
          <>
            <div
              style={{
                padding: "14px 24px",
                background: "var(--bg)",
                borderBottom: "var(--hairline) solid var(--border)",
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <span
                className="vn-tabular"
                style={{
                  fontSize: 13,
                  color: freeShipping.unlocked
                    ? "var(--success)"
                    : "var(--ink)",
                  fontWeight: freeShipping.unlocked ? 500 : 400,
                }}
              >
                {freeShipping.text}
              </span>
              <div
                style={{
                  height: 3,
                  background: "var(--border)",
                  width: "100%",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${freeShipping.percent}%`,
                    background: freeShipping.unlocked
                      ? "var(--success)"
                      : "var(--ink)",
                    transition: "width 0.25s ease",
                  }}
                />
              </div>
            </div>

            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "8px 24px 24px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {items.map((item) => {
                const product = getProductBySlug(item.slug);
                if (!product) return null;
                const color =
                  product.colors.find((c) => c.id === item.colorId) ??
                  product.colors[0];

                return (
                  <div
                    key={item.key}
                    style={{
                      padding: "20px 0",
                      borderBottom: "var(--hairline) solid var(--border)",
                      display: "flex",
                      gap: 16,
                    }}
                  >
                    <Link
                      href={`/produto/${product.slug}`}
                      onClick={closeDrawer}
                      style={{ flex: "none", width: 80 }}
                    >
                      <ProductArt
                        kind={product.category}
                        colorHex={color.hex}
                        strokeHex={color.stroke}
                        printHex={color.print}
                        title={product.artTitle}
                        chest={product.chestText}
                        imageUrl={color.images?.front}
                        alt={product.name}
                      />
                    </Link>

                    <div
                      style={{
                        flex: 1,
                        minWidth: 0,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 12,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 8,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 2,
                          }}
                        >
                          <Link
                            href={`/produto/${product.slug}`}
                            onClick={closeDrawer}
                            style={{
                              fontSize: 15,
                              fontWeight: 500,
                              color: "var(--ink)",
                              textDecoration: "none",
                            }}
                          >
                            {product.name}
                          </Link>
                          <span style={{ fontSize: 13, color: "var(--stone)" }}>
                            {color.label} · {item.size}
                          </span>
                        </div>
                        <span
                          className="vn-tabular"
                          style={{
                            fontSize: 15,
                            fontWeight: 500,
                            color: "var(--ink)",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatBRL(product.price * item.quantity)}
                        </span>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <div
                          className="vn-qty"
                          role="group"
                          aria-label={`Quantidade de ${product.name}`}
                        >
                          <button
                            type="button"
                            aria-label="Diminuir quantidade"
                            onClick={() => updateQuantity(item.key, -1)}
                          >
                            −
                          </button>
                          <output>{item.quantity}</output>
                          <button
                            type="button"
                            aria-label="Aumentar quantidade"
                            onClick={() => updateQuantity(item.key, 1)}
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          style={{
                            minHeight: 40,
                            border: 0,
                            background: "transparent",
                            color: "var(--stone)",
                            fontSize: 13,
                            textDecoration: "underline",
                            textUnderlineOffset: 3,
                            cursor: "pointer",
                          }}
                        >
                          Remover
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              <div
                style={{
                  borderBottom: "var(--hairline) solid var(--border)",
                  padding: "12px 0",
                }}
              >
                {couponCode ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      fontSize: 13,
                    }}
                  >
                    <span style={{ color: "var(--success)" }}>
                      Cupom {couponCode} aplicado (− {formatBRL(couponDiscount)})
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      style={{
                        border: 0,
                        background: "transparent",
                        color: "var(--stone)",
                        textDecoration: "underline",
                        cursor: "pointer",
                        fontSize: 13,
                      }}
                    >
                      Remover
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setCouponOpen((v) => !v)}
                      aria-expanded={couponOpen}
                      style={{
                        width: "100%",
                        minHeight: 40,
                        padding: 0,
                        border: 0,
                        background: "transparent",
                        color: "var(--ink)",
                        fontSize: 14,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        cursor: "pointer",
                      }}
                    >
                      <span>Tem cupom?</span>
                      <span aria-hidden="true" style={{ fontSize: 18 }}>
                        {couponOpen ? "−" : "+"}
                      </span>
                    </button>
                    {couponOpen && (
                      <form
                        onSubmit={handleCouponSubmit}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 8,
                          paddingTop: 8,
                        }}
                      >
                        <div style={{ display: "flex", gap: 8 }}>
                          <label htmlFor="cart-coupon" className="vn-sr-only">
                            Código do cupom
                          </label>
                          <input
                            id="cart-coupon"
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value)}
                            placeholder="Código do cupom"
                            className="vn-field__input"
                            style={{ minHeight: 44 }}
                          />
                          <button type="submit" className="vn-btn vn-btn--sm">
                            Aplicar
                          </button>
                        </div>
                        {couponError && (
                          <span
                            style={{ fontSize: 12, color: "var(--accent)" }}
                          >
                            {couponError}
                          </span>
                        )}
                      </form>
                    )}
                  </>
                )}
              </div>

              {upsell && (
                <div
                  style={{
                    paddingTop: 20,
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  <span className="vn-eyebrow">Leve junto</span>
                  <div
                    style={{
                      display: "flex",
                      gap: 12,
                      alignItems: "center",
                      padding: 12,
                      background: "var(--bg)",
                    }}
                  >
                    <div style={{ flex: "none", width: 52 }}>
                      <ProductArt
                        kind={upsell.category}
                        colorHex={upsell.colors[0].hex}
                        strokeHex={upsell.colors[0].stroke}
                        printHex={upsell.colors[0].print}
                        title={upsell.artTitle}
                        chest={upsell.chestText}
                        alt={upsell.name}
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
                        {upsell.name}
                      </span>
                      <span
                        className="vn-tabular"
                        style={{ fontSize: 13, color: "var(--stone)" }}
                      >
                        {formatBRL(upsell.price)}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="vn-btn vn-btn--secondary vn-btn--sm"
                      onClick={() =>
                        addItem(
                          {
                            slug: upsell.slug,
                            colorId: upsell.colors[0].id,
                            size:
                              upsell.sizes.find((s) => s.inStock)?.id ?? "A3",
                          },
                          false,
                        )
                      }
                    >
                      Adicionar
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div
              style={{
                padding: "20px 24px 24px",
                borderTop: "var(--hairline) solid var(--border)",
                background: "var(--surface)",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div
                className="vn-tabular"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                }}
              >
                <span style={{ fontSize: 15, color: "var(--text)" }}>
                  Subtotal
                </span>
                <span
                  style={{
                    fontSize: 20,
                    fontWeight: 500,
                    color: "var(--ink)",
                  }}
                >
                  {formatBRL(subtotalAfterCoupon)}
                </span>
              </div>

              <div
                className="vn-tabular"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 13,
                  color: "var(--success)",
                }}
              >
                <span>No Pix (5% OFF)</span>
                <span style={{ fontWeight: 500 }}>
                  {formatBRL(pixSubtotal)}
                </span>
              </div>

              <p
                className="vn-tabular"
                style={{
                  margin: 0,
                  fontSize: 12,
                  color: "var(--stone)",
                }}
              >
                ou até 3x de {formatBRL(calcInstallment(subtotalAfterCoupon))}{" "}
                sem juros · Frete calculado no checkout
              </p>

              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="vn-btn vn-btn--block"
                style={{ marginTop: 4 }}
              >
                Finalizar compra
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
