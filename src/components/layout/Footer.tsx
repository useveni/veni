"use client";

import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { useCart } from "@/components/commerce/CartProvider";
import { STORE_CONFIG } from "@/data/catalog";

export function Footer() {
  const { openSizeChart } = useCart();

  return (
    <footer data-theme="dark" className="vn-footer">
      <div className="vn-footer__inner">
        <div className="vn-footer__top">
          <div className="vn-footer__brand">
            <Wordmark align="left" size="md" href="/" />
            <p
              style={{
                margin: 0,
                fontSize: 14,
                lineHeight: 1.65,
                color: "var(--stone)",
              }}
            >
              Camisetas e quadros com fé católica de verdade, desenho limpo e
              produção sob demanda no Brasil.
            </p>
          </div>

          <nav aria-label="Rodapé" className="vn-footer__nav">
            <div className="vn-footer__col">
              <span className="vn-eyebrow">Loja</span>
              <Link href="/colecao/oversized">Oversized</Link>
              <Link href="/colecao/camisetas">Camisetas</Link>
              <Link href="/colecao/quadros">Quadros</Link>
              <Link href="/colecao/advento">Coleção Advento</Link>
            </div>

            <div className="vn-footer__col">
              <span className="vn-eyebrow">Ajuda</span>
              <Link href="/rastrear">Rastrear pedido</Link>
              <button
                type="button"
                onClick={() => openSizeChart("oversized")}
              >
                Tabela de medidas
              </button>
              <Link href="/trocas">Trocas e devoluções</Link>
              <a href={`mailto:${STORE_CONFIG.contactEmail}`}>Contato</a>
            </div>

            <div className="vn-footer__col">
              <span className="vn-eyebrow">Marca</span>
              <Link href="/sobre">Sobre a Veni</Link>
              <Link href="/privacidade">Privacidade</Link>
              <a
                href="https://instagram.com/usevenibr"
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram {STORE_CONFIG.instagram}
              </a>
            </div>
          </nav>
        </div>

        <div className="vn-footer__bottom">
          <span>
            {STORE_CONFIG.legalEntity} · {STORE_CONFIG.domain}
          </span>
          <span>Pagamentos via Mercado Pago · Produção sob demanda no Brasil</span>
        </div>
      </div>
    </footer>
  );
}
