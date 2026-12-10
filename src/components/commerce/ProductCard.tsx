"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useCart } from "@/components/commerce/CartProvider";
import { ProductArt } from "@/components/commerce/ProductArt";
import type { Product } from "@/data/catalog";
import {
  formatBRL,
  getProductMetaLine,
  getProductPixSummary,
} from "@/lib/commerce";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [hovered, setHovered] = useState(false);
  const [addedSize, setAddedSize] = useState<string | null>(null);
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistDone, setWaitlistDone] = useState(false);

  const primaryColor = product.colors[0];
  const isFrame = product.category === "quadros";
  const showBack = hovered && !isFrame;
  const showQuickBar = hovered && !product.soldOut;

  const badgeClass =
    product.badge?.kind === "accent"
      ? "vn-badge vn-badge--accent"
      : product.badge?.kind === "muted"
        ? "vn-badge vn-badge--muted"
        : "vn-badge";

  const handleQuickAdd = (sizeId: string) => {
    addItem(
      {
        slug: product.slug,
        colorId: primaryColor.id,
        size: sizeId,
        quantity: 1,
      },
      false,
    );
    setAddedSize(sizeId);
    window.setTimeout(() => setAddedSize(null), 1600);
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

  return (
    <article
      className="vn-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="vn-card__media-wrap">
        <Link
          href={`/produto/${product.slug}`}
          className="vn-card__media-link"
          aria-label={product.name}
        >
          <ProductArt
            kind={product.category}
            side={showBack ? "back" : "front"}
            colorHex={primaryColor.hex}
            strokeHex={primaryColor.stroke}
            printHex={primaryColor.print}
            title={product.artTitle}
            sub={product.artSub}
            chest={product.chestText}
            imageUrl={
              showBack
                ? primaryColor.images?.back
                : primaryColor.images?.front
            }
            alt={product.name}
          />
        </Link>

        {product.badge && (
          <span className={`vn-card__badge ${badgeClass}`}>
            {product.badge.text}
          </span>
        )}

        {showQuickBar && (
          <div className="vn-card__quick-bar">
            <span className="vn-card__quick-label">
              {addedSize ? `${addedSize} · na sacola` : "Adicionar:"}
            </span>
            <div className="vn-card__quick-sizes">
              {product.sizes
                .filter((s) => s.inStock)
                .map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Adicionar tamanho ${s.id} à sacola`}
                    className={`vn-card__quick-btn ${
                      addedSize === s.id ? "vn-card__quick-btn--active" : ""
                    }`}
                    onClick={() => handleQuickAdd(s.id)}
                  >
                    {s.id}
                  </button>
                ))}
            </div>
          </div>
        )}
      </div>

      <div className="vn-card__info">
        <div className="vn-card__top">
          <h3 className="vn-card__name">
            <Link href={`/produto/${product.slug}`}>{product.name}</Link>
          </h3>
          <span className="vn-card__price">{formatBRL(product.price)}</span>
        </div>

        <p className="vn-card__meta">{getProductMetaLine(product)}</p>

        {product.soldOut ? (
          waitlistDone ? (
            <p className="vn-card__meta" style={{ color: "var(--success)" }}>
              Avisaremos no seu e-mail quando esta peça voltar.
            </p>
          ) : waitlistOpen ? (
            <form
              onSubmit={handleWaitlist}
              style={{ display: "flex", gap: 6, marginTop: 4 }}
            >
              <label htmlFor={`wl-${product.slug}`} className="vn-sr-only">
                Seu e-mail
              </label>
              <input
                id={`wl-${product.slug}`}
                type="email"
                required
                value={waitlistEmail}
                onChange={(e) => setWaitlistEmail(e.target.value)}
                placeholder="seu@email.com"
                className="vn-field__input"
                style={{ minHeight: 40, fontSize: 14 }}
              />
              <button type="submit" className="vn-btn vn-btn--sm">
                Avisar
              </button>
            </form>
          ) : (
            <button
              type="button"
              className="vn-card__notify"
              onClick={() => setWaitlistOpen(true)}
            >
              Avise-me quando voltar
            </button>
          )
        ) : (
          <p className="vn-card__meta">
            {getProductPixSummary(product.price)}
          </p>
        )}
      </div>
    </article>
  );
}
