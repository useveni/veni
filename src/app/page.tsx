import Link from "next/link";
import { ProductArt } from "@/components/commerce/ProductArt";
import { ProductCard } from "@/components/commerce/ProductCard";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { getFeaturedProducts, getProductBySlug } from "@/data/catalog";

export default function HomePage() {
  const featured = getFeaturedProducts();
  const heroProduct = getProductBySlug("oversized-vem-e-ve")!;
  const heroColor = heroProduct.colors[0];

  return (
    <>
      <Navbar />

      <main>
        {/* Hero */}
        <section className="vn-hero">
          <div className="vn-hero__copy">
            <p className="vn-eyebrow">Primeira coleção · Advento</p>
            <h1 className="t-display-xl vn-hero__title">Veni.</h1>
            <p className="vn-hero__lead">
              Camisetas de algodão pesado e quadros autorais. Fé católica de
              verdade, em desenho limpo, produzida sob demanda no Brasil.
            </p>
            <div className="vn-hero__actions">
              <Link href="/colecao/advento" className="vn-btn">
                Ver a coleção
              </Link>
              <Link href="/sobre" className="vn-btn vn-btn--ghost">
                Sobre a marca
              </Link>
            </div>
          </div>

          <figure className="vn-hero__figure">
            <Link
              href={`/produto/${heroProduct.slug}`}
              aria-label={heroProduct.name}
            >
              <ProductArt
                kind="oversized"
                side="back"
                colorHex={heroColor.hex}
                strokeHex={heroColor.stroke}
                printHex={heroColor.print}
                title={heroProduct.artTitle}
                sub={heroProduct.artSub}
                chest={heroProduct.chestText}
                imageUrl={heroColor.images?.back}
                alt="Oversized Vem, e vê — estampa nas costas"
              />
            </Link>
            <figcaption className="vn-hero__caption">
              <span>Oversized “Vem, e vê” · estampa nas costas</span>
              <span>Algodão 180 g/m²</span>
            </figcaption>
          </figure>
        </section>

        {/* Em destaque */}
        <section aria-labelledby="destaque-title" className="vn-section-border">
          <div className="vn-container vn-section-pad">
            <div className="vn-section-header">
              <h2
                id="destaque-title"
                className="t-h2"
                style={{ margin: 0, color: "var(--ink)" }}
              >
                Em destaque
              </h2>
              <Link href="/colecao/todos" className="vn-btn vn-btn--ghost">
                Ver tudo
              </Link>
            </div>

            <div className="vn-product-grid">
              {featured.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          </div>
        </section>

        {/* Categorias */}
        <section aria-labelledby="categorias-title" className="vn-section-border">
          <div className="vn-container vn-section-pad">
            <h2 id="categorias-title" className="vn-sr-only">
              Categorias
            </h2>

            <div className="vn-categories">
              <article className="vn-category-card">
                <Link
                  href="/colecao/camisetas"
                  className="vn-category-card__media"
                  aria-label="Ver camisetas"
                >
                  <div style={{ width: "62%", maxWidth: 320 }}>
                    <ProductArt
                      kind="oversized"
                      side="front"
                      colorHex="#F3EFE7"
                      strokeHex="#C9C2B6"
                      printHex="#7A2A22"
                      title="Veni, Sancte"
                      chest="VENI SANCTE"
                      alt="Camisetas Veni"
                    />
                  </div>
                </Link>
                <div className="vn-category-card__body">
                  <h3
                    className="t-h3"
                    style={{ margin: 0, color: "var(--ink)" }}
                  >
                    Camisetas
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 15,
                      lineHeight: 1.55,
                      maxWidth: 420,
                    }}
                  >
                    Oversized de algodão 180g e regular para o dia a dia.
                    Medidas reais em centímetros, do P ao XGG.
                  </p>
                  <Link
                    href="/colecao/camisetas"
                    className="vn-btn vn-btn--ghost"
                    style={{ alignSelf: "flex-start" }}
                  >
                    Ver camisetas
                  </Link>
                </div>
              </article>

              <article className="vn-category-card">
                <Link
                  href="/colecao/quadros"
                  className="vn-category-card__media"
                  aria-label="Ver quadros"
                >
                  <div style={{ width: "62%", maxWidth: 320 }}>
                    <ProductArt
                      kind="quadros"
                      printHex="#7A2A22"
                      title="Magnificat"
                      sub="LC 1, 46"
                      alt="Quadros Veni"
                    />
                  </div>
                </Link>
                <div className="vn-category-card__body">
                  <h3
                    className="t-h3"
                    style={{ margin: 0, color: "var(--ink)" }}
                  >
                    Quadros
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 15,
                      lineHeight: 1.55,
                      maxWidth: 420,
                    }}
                  >
                    Pôsteres e quadros em A3 e A4. Feitos para conviver com a
                    casa, não só com um canto dela.
                  </p>
                  <Link
                    href="/colecao/quadros"
                    className="vn-btn vn-btn--ghost"
                    style={{ alignSelf: "flex-start" }}
                  >
                    Ver quadros
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Manifesto (Noite) */}
        <section
          data-theme="dark"
          aria-labelledby="manifesto-title"
          className="vn-manifesto"
        >
          <div className="vn-manifesto__inner">
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <p className="vn-eyebrow">Por que a Veni</p>
              <h2
                id="manifesto-title"
                className="t-quote"
                style={{ margin: 0, color: "var(--ink)" }}
              >
                Para quem prefere que a peça fale baixo.
              </h2>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 20,
                paddingTop: 8,
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: 17,
                  lineHeight: 1.65,
                  color: "var(--ink)",
                }}
              >
                Sem sermão no peito. Sem estampa gritando.
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: 16,
                  lineHeight: 1.7,
                  color: "var(--text)",
                }}
              >
                Veni quer dizer “vem”, em latim. É o convite de Jesus aos
                primeiros discípulos — “vinde e vede” — e a primeira palavra da
                oração ao Espírito Santo. Fazemos roupas e quadros que carregam
                essa tradição com contenção, em tecidos que duram.
              </p>
              <Link
                href="/sobre"
                style={{
                  alignSelf: "flex-start",
                  minHeight: 44,
                  display: "inline-flex",
                  alignItems: "center",
                  color: "var(--ink)",
                  fontSize: 14,
                  textDecoration: "underline",
                  textUnderlineOffset: 4,
                }}
              >
                Ler a história da marca
              </Link>
            </div>
          </div>
        </section>

        {/* Faixa de confianca */}
        <section aria-label="Como trabalhamos" className="vn-section-border">
          <div className="vn-container vn-section-pad">
            <div className="vn-trust-grid">
              <div className="vn-trust-item">
                <p className="vn-eyebrow">Produção sob demanda</p>
                <p
                  style={{
                    margin: 0,
                    fontSize: 15,
                    lineHeight: 1.6,
                    color: "var(--text)",
                  }}
                >
                  Cada peça é produzida depois do seu pedido, em 3 a 5 dias
                  úteis, no Brasil. Sem estoque parado.
                </p>
              </div>
              <div className="vn-trust-item">
                <p className="vn-eyebrow">5% OFF no Pix</p>
                <p
                  style={{
                    margin: 0,
                    fontSize: 15,
                    lineHeight: 1.6,
                    color: "var(--text)",
                  }}
                >
                  Desconto imediato sobre os produtos no Pix, ou até 3x sem
                  juros no cartão pelo Mercado Pago.
                </p>
              </div>
              <div className="vn-trust-item">
                <p className="vn-eyebrow">Troca em 7 dias</p>
                <p
                  style={{
                    margin: 0,
                    fontSize: 15,
                    lineHeight: 1.6,
                    color: "var(--text)",
                  }}
                >
                  Primeira troca simples em até 7 dias depois de receber.
                  Atendimento direto por e-mail ou WhatsApp.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
