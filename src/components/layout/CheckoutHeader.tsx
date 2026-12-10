"use client";

import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { useCart } from "@/components/commerce/CartProvider";
import { LockIcon } from "@/components/ui/Icons";

export function CheckoutHeader() {
  const { openDrawer } = useCart();

  return (
    <header className="vn-nav">
      <div
        className="vn-container"
        style={{
          height: "clamp(64px, 6vw, 76px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <Wordmark href="/" size="sm" plain align="left" />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            fontSize: 13,
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: "var(--stone)",
            }}
          >
            <LockIcon />
            Ambiente seguro
          </span>
          <button
            type="button"
            onClick={openDrawer}
            style={{
              background: "transparent",
              border: 0,
              padding: 0,
              color: "var(--ink)",
              textDecoration: "underline",
              textUnderlineOffset: 3,
              minHeight: 44,
              display: "inline-flex",
              alignItems: "center",
              cursor: "pointer",
              fontFamily: "var(--font-sans)",
              fontSize: 13,
            }}
          >
            Voltar à sacola
          </button>
          <Link href="/colecao/todos" className="vn-sr-only">
            Voltar para a loja
          </Link>
        </div>
      </div>
    </header>
  );
}
