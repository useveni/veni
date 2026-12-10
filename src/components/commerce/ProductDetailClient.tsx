"use client";

import { useState, type FormEvent } from "react";
import { useCart } from "@/components/commerce/CartProvider";
import { ProductArt } from "@/components/commerce/ProductArt";
import { ShippingCalculator } from "@/components/commerce/ShippingCalculator";
import { Accordion } from "@/components/ui/Accordion";
import { BagIcon, ChatIcon } from "@/components/ui/Icons";
import type { Product } from "@/data/catalog";
import {
  calcInstallment,
  calcPixUnitPrice,
  formatBRL,
  getWhatsAppUrl,
} from "@/lib/commerce";

interface ProductDetailClientProps {
  product: Product;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { addItem, openSizeChart } = useCart();
  const [colorId, setColorId] = useState(product.colors[0].id);
  const firstAvailableSize =
    product.sizes.find((s) => s.inStock)?.id ?? product.sizes[0]?.id ?? "";
  const [selectedSize, setSelectedSize] = useState(firstAvailableSize);
  const [sizeError, setSizeError] = useState(false);
  const [mobileSlide, setMobileSlide] = useState(0);
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistDone, setWaitlistDone] = useState(false);

  const curColor =
    product.colors.find((c) => c.id === colorId) ?? product.colors[0];
  const curSizeObj = product.sizes.find((s) => s.id === selectedSize);
  const isFrame = product.category === "quadros";

  const handleAdd = () => {
    if (!selectedSize || !curSizeObj?.inStock) {
      setSizeError(true);
      return;
    }
    setSizeError(false);
    addItem(
      {
        slug: product.slug,
        colorId: curColor.id,
        size: selectedSize,
        quantity: 1,
      },
      true,
    );
  };

  const handleWaitlist = async (e: FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail.trim()) return;
    await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: product.slug, email: waitlistEmail }),
    });
    setWaitlistDone(true);
    setWaitlistEmail("");
  };

  const whatsHref = getWhatsAppUrl(
    `Olá, tenho uma dúvida sobre o tamanho de ${product.name} na Veni.`,
  );

  const gallerySlides = isFrame
    ? [
        {
          id: "front",
          node: (
            <ProductArt
              kind="quadros"
              printHex={curColor.print}
              title={product.artTitle}
              sub={product.artSub}
              imageUrl={curColor.images?.front}
              alt={`${product.name} — frente`}
            />
          ),
        },
        {
          id: "detail",
          node: (
            <div
              style={{
                width: "100%",
                aspectRatio: "4 / 5",
                background: "var(--surface-sunken)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--text)",
                fontSize: 13,
                padding: 24,
                textAlign: "center",
              }}
            >
              Detalhe do papel fosco e da tipografia
            </div>
          ),
        },
        {
          id: "ambient",
          node: (
            <div
              style={{
                width: "100%",
                aspectRatio: "4 / 5",
                background: "var(--surface-sunken)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--text)",
                fontSize: 13,
                padding: 24,
                textAlign: "center",
              }}
            >
              Na parede · formato {product.format ?? "A3 · 29,7 × 42 cm"}
            </div>
          ),
        },
      ]
    : [
        {
          id: "front",
          node: (
            <ProductArt
              kind={product.category}
              side="front"
              colorHex={curColor.hex}
              strokeHex={curColor.stroke}
              printHex={curColor.print}
              title={product.artTitle}
              sub={product.artSub}
              chest={product.chestText}
              imageUrl={curColor.images?.front}
              alt={`${product.name} — frente (${curColor.label})`}
            />
          ),
        },
        {
          id: "back",
          node: (
            <ProductArt
              kind={product.category}
              side="back"
              colorHex={curColor.hex}
              strokeHex={curColor.stroke}
              printHex={curColor.print}
              title={product.artTitle}
              sub={product.artSub}
              chest={product.chestText}
              imageUrl={curColor.images?.back}
              alt={`${product.name} — costas (${curColor.label})`}
            />
          ),
        },
        {
          id: "detail",
          node: (
            <div
              style={{
                width: "100%",
                aspectRatio: "4 / 5",
                background: "var(--surface-sunken)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--text)",
                fontSize: 13,
                padding: 24,
                textAlign: "center",
              }}
            >
              Detalhe da estampa e do tecido
            </div>
          ),
        },
        {
          id: "worn",
          node: (
            <div
              style={{
                width: "100%",
                aspectRatio: "4 / 5",
                background: "var(--surface-sunken)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--text)",
                fontSize: 13,
                padding: 24,
                textAlign: "center",
              }}
            >
              Vestida · modelo 1,78 m, veste G
            </div>
          ),
        },
      ];

  return (
    <section className="vn-pdp">
      {/* Desktop 2x2 Gallery */}
      <div aria-label="Fotos do produto" className="vn-gallery-desktop">
        {gallerySlides.map((slide) => (
          <div key={slide.id}>{slide.node}</div>
        ))}
      </div>

      {/* Mobile snap carousel */}
      <div className="vn-gallery-mobile">
        <div
          aria-label="Fotos do produto"
          className="vn-gallery-track"
          onScroll={(e) => {
            const el = e.currentTarget;
            const slideW = el.clientWidth * 0.86;
            if (slideW > 0) {
              setMobileSlide(
                Math.min(
                  gallerySlides.length - 1,
                  Math.round(el.scrollLeft / slideW),
                ),
              );
            }
          }}
        >
          {gallerySlides.map((slide) => (
            <div key={slide.id} className="vn-gallery-slide">
              {slide.node}
            </div>
          ))}
        </div>
        <div
          aria-hidden="true"
          style={{ display: "flex", justifyContent: "center", gap: 6 }}
        >
          {gallerySlides.map((slide, idx) => (
            <span
              key={slide.id}
              style={{
                width: 16,
                height: 2,
                background:
                  idx === mobileSlide ? "var(--ink)" : "var(--border-strong)",
              }}
            />
          ))}
        </div>
      </div>

      {/* Buy Box */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <p className="vn-eyebrow">{product.categoryLabel}</p>
          <h1 className="t-h1" style={{ margin: 0, color: "var(--ink)" }}>
            {product.shortName}
          </h1>
          <div
            className="vn-tabular"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
              marginTop: 4,
            }}
          >
            <span
              style={{ fontSize: 22, fontWeight: 500, color: "var(--ink)" }}
            >
              {formatBRL(product.price)}
            </span>
            <span
              style={{ fontSize: 14, lineHeight: 1.5, color: "var(--stone)" }}
            >
              {formatBRL(calcPixUnitPrice(product.price))} no Pix (5% OFF) · ou
              3x de {formatBRL(calcInstallment(product.price))} sem juros
            </span>
          </div>
        </div>

        {/* Colors */}
        {product.colors.length > 0 && (
          <fieldset
            style={{
              border: 0,
              margin: 0,
              padding: "24px 0 0",
              borderTop: "var(--hairline) solid var(--border)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <legend
              style={{
                padding: 0,
                width: "100%",
                fontSize: 13,
                fontWeight: 500,
                color: "var(--ink)",
                marginBottom: 8,
              }}
            >
              Cor:{" "}
              <span style={{ fontWeight: 400, color: "var(--text)" }}>
                {curColor.label}
              </span>
            </legend>
            <div style={{ display: "flex", gap: 8 }}>
              {product.colors.map((c) => {
                const active = c.id === curColor.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={active}
                    aria-label={c.label}
                    className={`vn-swatch-btn vn-swatch-btn--lg ${
                      active ? "vn-swatch-btn--active" : ""
                    }`}
                    onClick={() => setColorId(c.id)}
                  >
                    <span style={{ background: c.hex }} />
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Sizes */}
        <fieldset
          style={{
            border: 0,
            margin: 0,
            padding: 0,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              fontSize: 13,
              fontWeight: 500,
              color: "var(--ink)",
            }}
          >
            <span>
              {isFrame ? "Formato" : "Tamanho"}
              {selectedSize ? `: ${selectedSize}` : ""}
            </span>
            {!isFrame && (
              <button
                type="button"
                onClick={() =>
                  openSizeChart(
                    product.category === "regular" ? "regular" : "oversized",
                  )
                }
                style={{
                  border: 0,
                  background: "transparent",
                  padding: 0,
                  fontFamily: "var(--font-sans)",
                  fontSize: 13,
                  fontWeight: 400,
                  color: "var(--ink)",
                  textDecoration: "underline",
                  textUnderlineOffset: 3,
                  cursor: "pointer",
                }}
              >
                Tabela de medidas
              </button>
            )}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {product.sizes.map((s) => {
              const active = selectedSize === s.id && s.inStock;
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={!s.inStock}
                  aria-pressed={active}
                  className={`vn-size-btn ${
                    active ? "vn-size-btn--active" : ""
                  }`}
                  onClick={() => {
                    setSelectedSize(s.id);
                    setSizeError(false);
                  }}
                >
                  {s.id}
                </button>
              );
            })}
          </div>
          {sizeError && (
            <span style={{ fontSize: 13, color: "var(--accent)" }}>
              Escolha um tamanho disponível para continuar.
            </span>
          )}
        </fieldset>

        {/* Primary CTA or Waitlist */}
        {product.soldOut ? (
          <div
            style={{
              padding: 20,
              background: "var(--surface)",
              border: "var(--hairline) solid var(--border)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: 14,
                fontWeight: 500,
                color: "var(--ink)",
              }}
            >
              Esta peça está esgotada no momento.
            </p>
            {waitlistDone ? (
              <p style={{ margin: 0, fontSize: 14, color: "var(--success)" }}>
                Pronto. Avisaremos no seu e-mail assim que ela voltar ao
                catálogo.
              </p>
            ) : (
              <form
                onSubmit={handleWaitlist}
                style={{ display: "flex", gap: 8 }}
              >
                <label htmlFor="pdp-waitlist" className="vn-sr-only">
                  Seu e-mail
                </label>
                <input
                  id="pdp-waitlist"
                  type="email"
                  required
                  placeholder="seu@email.com"
                  value={waitlistEmail}
                  onChange={(e) => setWaitlistEmail(e.target.value)}
                  className="vn-field__input"
                />
                <button type="submit" className="vn-btn">
                  Avise-me
                </button>
              </form>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button
              type="button"
              onClick={handleAdd}
              className="vn-btn vn-btn--block"
            >
              <BagIcon size={18} />
              Adicionar à sacola
            </button>
            <p
              style={{
                margin: 0,
                fontSize: 13,
                lineHeight: 1.45,
                color: "var(--stone)",
              }}
            >
              Produzida depois do pedido, em 3 a 5 dias úteis.
            </p>
          </div>
        )}

        {/* Shipping calculator */}
        <ShippingCalculator sku={curSizeObj?.youdrawSku} />

        {/* Accordions */}
        <Accordion
          defaultOpenIndex={0}
          items={[
            {
              id: "fabric",
              title: isFrame ? "Papel e acabamento" : "Tecido e acabamento",
              body: product.copy.fabric,
            },
            {
              id: "art",
              title: "Sobre a arte",
              body: product.copy.art,
            },
            {
              id: "shipping",
              title: "Produção, envio e trocas",
              body: product.copy.shipping,
            },
          ]}
        />

        {/* WhatsApp help */}
        <a
          href={whatsHref}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            alignSelf: "flex-start",
            minHeight: 44,
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontSize: 14,
            color: "var(--ink)",
          }}
        >
          <ChatIcon />
          Dúvida sobre tamanho? Fale no WhatsApp
        </a>
      </div>
    </section>
  );
}
