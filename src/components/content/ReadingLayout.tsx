import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

interface ReadingLayoutProps {
  eyebrow: string;
  title: string;
  children: ReactNode;
}

export function ReadingLayout({ eyebrow, title, children }: ReadingLayoutProps) {
  return (
    <>
      <Navbar announce={false} />
      <main
        style={{
          padding:
            "clamp(48px, 6.9vw, 88px) var(--gutter) clamp(64px, 8.7vw, 112px)",
        }}
      >
        <article className="vn-reading">
          <header style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <p className="vn-eyebrow">{eyebrow}</p>
            <h1 className="t-h1" style={{ margin: 0, color: "var(--ink)" }}>
              {title}
            </h1>
          </header>
          <hr />
          {children}
        </article>
      </main>
      <Footer />
    </>
  );
}
