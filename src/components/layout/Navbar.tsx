"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { useCart } from "@/components/commerce/CartProvider";
import { BagIcon, CloseIcon, MenuIcon, SearchIcon } from "@/components/ui/Icons";
import { PRODUCTS } from "@/data/catalog";

interface NavbarProps {
  announce?: boolean;
}

export function Navbar({ announce = true }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount, openDrawer, openSizeChart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    router.push(q ? `/colecao/todos?q=${encodeURIComponent(q)}` : "/colecao/todos");
  };

  const quickMatches =
    query.trim().length >= 2
      ? PRODUCTS.filter((p) =>
          `${p.name} ${p.artTitle} ${p.categoryLabel}`
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
        ).slice(0, 4)
      : [];

  return (
    <div>
      {announce && (
        <div data-theme="dark" className="vn-announce">
          Frete grátis acima de R$ 249 · 5% OFF no Pix
        </div>
      )}

      <header className="vn-nav">
        <div className="vn-nav__inner">
          <div className="vn-nav__left">
            <button
              type="button"
              className="vn-nav__icon-btn vn-nav__mobile-only"
              aria-label="Abrir menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <MenuIcon />
            </button>

            <nav aria-label="Principal" className="vn-nav__links">
              <Link
                href="/colecao/camisetas"
                aria-current={pathname === "/colecao/camisetas" ? "page" : undefined}
              >
                Camisetas
              </Link>
              <Link
                href="/colecao/quadros"
                aria-current={pathname === "/colecao/quadros" ? "page" : undefined}
              >
                Quadros
              </Link>
              <Link
                href="/colecao/advento"
                aria-current={pathname === "/colecao/advento" ? "page" : undefined}
              >
                Coleções
              </Link>
            </nav>
          </div>

          <div className="vn-nav__desktop-wordmark">
            <Wordmark href="/" size="sm" plain />
          </div>
          <div className="vn-nav__mobile-wordmark">
            <Wordmark href="/" size="sm" plain />
          </div>

          <div className="vn-nav__actions">
            <button
              type="button"
              className="vn-nav__desktop-only"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((v) => !v)}
            >
              Buscar
            </button>
            <button
              type="button"
              className="vn-nav__icon-btn vn-nav__mobile-only"
              aria-label="Buscar"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((v) => !v)}
            >
              <SearchIcon />
            </button>

            <Link
              href="/rastrear"
              className="vn-nav__desktop-only"
              aria-current={pathname === "/rastrear" ? "page" : undefined}
            >
              Rastrear
            </Link>

            <Link
              href="/conta"
              className="vn-nav__desktop-only"
              aria-current={
                pathname === "/conta" || pathname === "/entrar"
                  ? "page"
                  : undefined
              }
            >
              Conta
            </Link>

            <button
              type="button"
              className="vn-nav__desktop-only"
              onClick={openDrawer}
              aria-label={`Abrir sacola, ${totalCount} ${totalCount === 1 ? "item" : "itens"}`}
            >
              <span>Sacola</span>
              {totalCount > 0 && <span className="vn-count">{totalCount}</span>}
            </button>

            <button
              type="button"
              className="vn-nav__icon-btn vn-nav__mobile-only"
              onClick={openDrawer}
              aria-label={`Abrir sacola, ${totalCount} ${totalCount === 1 ? "item" : "itens"}`}
              style={{ position: "relative" }}
            >
              <BagIcon />
              {totalCount > 0 && (
                <span
                  className="vn-count"
                  style={{
                    position: "absolute",
                    top: 6,
                    right: 2,
                    minWidth: 16,
                    height: 16,
                    padding: "0 4px",
                    marginLeft: 0,
                    fontSize: 10,
                  }}
                >
                  {totalCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {searchOpen && (
        <div className="vn-search-bar" role="search">
          <div className="vn-search-bar__inner">
            <form
              onSubmit={handleSearchSubmit}
              style={{ display: "flex", gap: 8, flex: 1 }}
            >
              <label htmlFor="vn-site-search" className="vn-sr-only">
                Buscar peças
              </label>
              <input
                id="vn-site-search"
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por oversized, quadro, Pax, Advento..."
                className="vn-field__input"
              />
              <button type="submit" className="vn-btn vn-btn--sm">
                Buscar
              </button>
            </form>
            <button
              type="button"
              className="vn-nav__icon-btn"
              aria-label="Fechar busca"
              onClick={() => setSearchOpen(false)}
            >
              <CloseIcon />
            </button>
          </div>
          {quickMatches.length > 0 && (
            <div
              className="vn-container"
              style={{
                paddingBottom: 16,
                display: "flex",
                flexWrap: "wrap",
                gap: "8px 24px",
              }}
            >
              {quickMatches.map((p) => (
                <Link
                  key={p.slug}
                  href={`/produto/${p.slug}`}
                  style={{ fontSize: 14, minHeight: 36, display: "inline-flex", alignItems: "center" }}
                >
                  {p.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {menuOpen && (
        <>
          <div
            className="vn-scrim"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="vn-drawer vn-drawer--left"
          >
            <div
              style={{
                padding: "16px 20px",
                borderBottom: "var(--hairline) solid var(--border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Wordmark href="/" size="sm" plain align="left" />
              <button
                type="button"
                className="vn-nav__icon-btn"
                aria-label="Fechar menu"
                onClick={() => setMenuOpen(false)}
              >
                <CloseIcon />
              </button>
            </div>
            <nav
              aria-label="Menu principal"
              style={{
                padding: 20,
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              {[
                { href: "/colecao/oversized", label: "Oversized" },
                { href: "/colecao/camisetas", label: "Camisetas" },
                { href: "/colecao/quadros", label: "Quadros" },
                { href: "/colecao/advento", label: "Coleção Advento" },
                { href: "/colecao/todos", label: "Todas as peças" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    minHeight: 48,
                    display: "flex",
                    alignItems: "center",
                    fontSize: 16,
                    textDecoration: "none",
                    borderBottom: "var(--hairline) solid var(--border)",
                  }}
                >
                  {item.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openSizeChart("oversized");
                }}
                style={{
                  minHeight: 48,
                  display: "flex",
                  alignItems: "center",
                  fontSize: 15,
                  color: "var(--stone)",
                  background: "transparent",
                  border: 0,
                  borderBottom: "var(--hairline) solid var(--border)",
                  padding: 0,
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                Tabela de medidas
              </button>
              {[
                { href: "/conta", label: "Minha conta e pedidos" },
                { href: "/rastrear", label: "Rastrear pedido" },
                { href: "/sobre", label: "Sobre a Veni" },
                { href: "/trocas", label: "Trocas e devoluções" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    minHeight: 48,
                    display: "flex",
                    alignItems: "center",
                    fontSize: 15,
                    color: "var(--stone)",
                    textDecoration: "none",
                  }}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
        </>
      )}
    </div>
  );
}
