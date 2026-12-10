import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/commerce/ProductCard";
import { ProductDetailClient } from "@/components/commerce/ProductDetailClient";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import {
  PRODUCTS,
  getProductBySlug,
  getRelatedProducts,
} from "@/data/catalog";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Produto" };
  return {
    title: product.name,
    description: `${product.categoryLabel} · ${product.copy.art}`,
  };
}

export default async function ProdutoSlugPage({ params }: PageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const related = getRelatedProducts(product.slug, 3);
  const categoryHref =
    product.category === "quadros"
      ? "/colecao/quadros"
      : product.category === "oversized"
        ? "/colecao/oversized"
        : "/colecao/camisetas";
  const categoryName =
    product.category === "quadros"
      ? "Quadros"
      : product.category === "oversized"
        ? "Oversized"
        : "Camisetas";

  return (
    <>
      <Navbar />

      <main>
        <div className="vn-container" style={{ paddingTop: 20 }}>
          <nav aria-label="Você está em" className="vn-breadcrumb">
            <Link href="/">Início</Link>
            <span aria-hidden="true">/</span>
            <Link href={categoryHref}>{categoryName}</Link>
            <span aria-hidden="true">/</span>
            <span>{product.shortName}</span>
          </nav>
        </div>

        <ProductDetailClient product={product} />

        <section aria-labelledby="combine-title" className="vn-section-border">
          <div className="vn-container vn-section-pad">
            <h2
              id="combine-title"
              className="t-h2"
              style={{ margin: "0 0 40px", color: "var(--ink)" }}
            >
              Combine com
            </h2>
            <div className="vn-product-grid">
              {related.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
