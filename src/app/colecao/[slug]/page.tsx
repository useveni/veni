import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CollectionClient } from "@/components/commerce/CollectionClient";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { COLLECTIONS } from "@/data/catalog";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return Object.keys(COLLECTIONS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const col = COLLECTIONS[slug];
  if (!col) return { title: "Coleção" };
  return {
    title: col.title,
    description: col.description,
  };
}

export default async function ColecaoSlugPage({ params }: PageProps) {
  const { slug } = await params;
  const collection = COLLECTIONS[slug];
  if (!collection) notFound();

  return (
    <>
      <Navbar />
      <main>
        <header
          className="vn-container"
          style={{
            paddingTop: "clamp(32px, 5vw, 72px)",
            paddingBottom: "clamp(32px, 3.2vw, 40px)",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <nav aria-label="Você está em" className="vn-breadcrumb">
            <Link href="/">Início</Link>
            <span aria-hidden="true">/</span>
            <span>Coleções</span>
          </nav>
          <h1 className="t-display-l" style={{ margin: 0, color: "var(--ink)" }}>
            {collection.title}
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: 17,
              lineHeight: 1.6,
              maxWidth: 560,
            }}
          >
            {collection.description}
          </p>
        </header>

        <Suspense fallback={<div className="vn-container">Carregando...</div>}>
          <CollectionClient collection={collection} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
