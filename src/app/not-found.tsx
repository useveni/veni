import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export default function NotFound() {
  return (
    <>
      <Navbar announce={false} />
      <main
        className="vn-container"
        style={{
          paddingTop: "clamp(64px, 9vw, 112px)",
          paddingBottom: "clamp(64px, 9vw, 112px)",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 20,
        }}
      >
        <p className="vn-eyebrow">Página não encontrada</p>
        <h1 className="t-h1" style={{ margin: 0, color: "var(--ink)" }}>
          Não encontramos o que você procurava.
        </h1>
        <p style={{ margin: 0, fontSize: 16, color: "var(--stone)" }}>
          O endereço pode ter mudado ou a peça pode ter saído do catálogo.
        </p>
        <div style={{ display: "flex", gap: 16, paddingTop: 8 }}>
          <Link href="/" className="vn-btn">
            Voltar ao início
          </Link>
          <Link href="/colecao/advento" className="vn-btn vn-btn--secondary">
            Ver a coleção
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
