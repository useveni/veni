"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ProductCard } from "@/components/commerce/ProductCard";
import { CloseIcon, FilterIcon } from "@/components/ui/Icons";
import {
  COLOR_FILTERS,
  PRODUCTS,
  type CollectionInfo,
  type ProductCategory,
} from "@/data/catalog";

interface CollectionClientProps {
  collection: CollectionInfo;
}

const CATEGORIES: Array<{ id: ProductCategory | "todos"; label: string }> = [
  { id: "todos", label: "Todos" },
  { id: "oversized", label: "Oversized" },
  { id: "regular", label: "Regular" },
  { id: "quadros", label: "Quadros" },
];

const SIZES = ["P", "M", "G", "GG", "XGG", "A4", "A3"] as const;

export function CollectionClient({ collection }: CollectionClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const activeCategory =
    (searchParams.get("categoria") as ProductCategory | "todos" | null) ??
    collection.defaultCategory ??
    "todos";
  const activeColor = searchParams.get("cor") ?? "";
  const activeSize = searchParams.get("tamanho") ?? "";
  const activeSort = searchParams.get("ordem") ?? "destaques";
  const searchQuery = searchParams.get("q") ?? "";

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams.toString());
    if (!value || value === "todos" && key === "categoria") {
      if (key === "categoria") {
        next.set("categoria", "todos");
      } else {
        next.delete(key);
      }
    } else {
      next.set(key, value);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const clearFilters = () => {
    router.replace(pathname, { scroll: false });
  };

  const filtered = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      if (
        collection.slug !== "todos" &&
        collection.slug !== "camisetas" &&
        collection.slug !== "oversized" &&
        collection.slug !== "quadros"
      ) {
        if (!p.collections.includes(collection.slug)) return false;
      }

      if (activeCategory !== "todos" && p.category !== activeCategory) {
        return false;
      }

      if (activeColor) {
        const hasColor = p.colors.some((c) => c.id === activeColor);
        if (!hasColor) return false;
      }

      if (activeSize) {
        const hasSize = p.sizes.some((s) => s.id === activeSize && s.inStock);
        if (!hasSize) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${p.name} ${p.artTitle} ${p.categoryLabel} ${p.copy.art}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    if (activeSort === "menor") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (activeSort === "maior") {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (activeSort === "novidades") {
      list = [...list].sort(
        (a, b) => Number(Boolean(b.badge)) - Number(Boolean(a.badge)),
      );
    }

    return list;
  }, [
    collection.slug,
    activeCategory,
    activeColor,
    activeSize,
    activeSort,
    searchQuery,
  ]);

  const countLabel = `${filtered.length} ${
    filtered.length === 1 ? "item" : "itens"
  }`;

  const activeExtraCount = (activeColor ? 1 : 0) + (activeSize ? 1 : 0);

  return (
    <>
      <div className="vn-filters-wrap">
        {/* Desktop filter toolbar */}
        <div
          role="toolbar"
          aria-label="Filtros"
          className="vn-filters-desktop"
        >
          <div className="vn-filter-group">
            <span className="vn-eyebrow">Categoria</span>
            <div style={{ display: "flex", gap: 4 }}>
              {CATEGORIES.map((c) => {
                const on = activeCategory === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={on}
                    className={`vn-chip-btn ${on ? "vn-chip-btn--active" : ""}`}
                    onClick={() => updateParam("categoria", c.id)}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="vn-filter-group">
            <span className="vn-eyebrow">Cor</span>
            <div style={{ display: "flex", gap: 6 }}>
              {COLOR_FILTERS.map((c) => {
                const on = activeColor === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={on}
                    aria-label={c.label}
                    title={c.label}
                    className={`vn-swatch-btn ${
                      on ? "vn-swatch-btn--active" : ""
                    }`}
                    onClick={() => updateParam("cor", on ? null : c.id)}
                  >
                    <span style={{ background: c.hex }} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="vn-filter-group">
            <span className="vn-eyebrow">Tamanho</span>
            <div style={{ display: "flex", gap: 2 }}>
              {SIZES.slice(0, 5).map((s) => {
                const on = activeSize === s;
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={on}
                    className={`vn-chip-btn ${on ? "vn-chip-btn--active" : ""}`}
                    style={{ minWidth: 40, padding: "0 8px" }}
                    onClick={() => updateParam("tamanho", on ? null : s)}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          <label
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 13,
              color: "var(--stone)",
            }}
          >
            Ordenar
            <select
              value={activeSort}
              onChange={(e) => updateParam("ordem", e.target.value)}
              className="vn-select"
            >
              <option value="destaques">Destaques</option>
              <option value="novidades">Novidades</option>
              <option value="menor">Menor preço</option>
              <option value="maior">Maior preço</option>
            </select>
          </label>
        </div>

        {/* Mobile filter toolbar */}
        <div className="vn-filters-mobile">
          <div
            role="toolbar"
            aria-label="Categoria"
            style={{
              display: "flex",
              gap: 4,
              padding: "10px 20px",
              overflowX: "auto",
              borderBottom: "var(--hairline) solid var(--border)",
            }}
          >
            {CATEGORIES.map((c) => {
              const on = activeCategory === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={on}
                  className={`vn-chip-btn ${on ? "vn-chip-btn--active" : ""}`}
                  style={{ flex: "none" }}
                  onClick={() => updateParam("categoria", c.id)}
                >
                  {c.label}
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            }}
          >
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              style={{
                minHeight: 52,
                border: 0,
                borderRight: "var(--hairline) solid var(--border)",
                background: "transparent",
                color: "var(--ink)",
                fontFamily: "var(--font-sans)",
                fontSize: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                cursor: "pointer",
              }}
            >
              <FilterIcon />
              Cor e tamanho{activeExtraCount > 0 ? ` (${activeExtraCount})` : ""}
            </button>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                color: "var(--ink)",
              }}
            >
              <select
                aria-label="Ordenar"
                value={activeSort}
                onChange={(e) => updateParam("ordem", e.target.value)}
                style={{
                  width: "100%",
                  minHeight: 52,
                  border: 0,
                  background: "transparent",
                  color: "var(--ink)",
                  fontFamily: "var(--font-sans)",
                  fontSize: 14,
                  textAlign: "center",
                }}
              >
                <option value="destaques">Ordenar: Destaques</option>
                <option value="novidades">Ordenar: Novidades</option>
                <option value="menor">Ordenar: Menor preço</option>
                <option value="maior">Ordenar: Maior preço</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Products section */}
      <section
        aria-label="Produtos"
        className="vn-container"
        style={{
          paddingTop: 24,
          paddingBottom: "clamp(64px, 8.7vw, 112px)",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <p style={{ margin: 0, fontSize: 13, color: "var(--stone)" }}>
            {countLabel}
            {searchQuery.trim() ? ` para “${searchQuery.trim()}”` : ""}
          </p>

          {(activeColor || activeSize || searchQuery) && (
            <button
              type="button"
              onClick={clearFilters}
              className="vn-btn vn-btn--ghost"
              style={{ fontSize: 13, minHeight: 36 }}
            >
              Limpar filtros
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div
            style={{
              padding: "48px 0",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: 16,
            }}
          >
            <p className="t-h3" style={{ margin: 0, color: "var(--ink)" }}>
              Nenhuma peça encontrada com esses filtros.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="vn-btn vn-btn--secondary"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="vn-product-grid">
            {filtered.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Mobile filter drawer */}
      {mobileFilterOpen && (
        <>
          <div
            className="vn-scrim"
            onClick={() => setMobileFilterOpen(false)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Filtrar por cor e tamanho"
            className="vn-drawer"
          >
            <div
              style={{
                padding: "20px 24px",
                borderBottom: "var(--hairline) solid var(--border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <h2 className="t-h3" style={{ margin: 0, color: "var(--ink)" }}>
                Cor e tamanho
              </h2>
              <button
                type="button"
                className="vn-nav__icon-btn"
                aria-label="Fechar filtros"
                onClick={() => setMobileFilterOpen(false)}
              >
                <CloseIcon />
              </button>
            </div>

            <div
              style={{
                flex: 1,
                padding: 24,
                display: "flex",
                flexDirection: "column",
                gap: 28,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <span className="vn-eyebrow">Cor</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {COLOR_FILTERS.map((c) => {
                    const on = activeColor === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={on}
                        className={`vn-chip-btn ${
                          on ? "vn-chip-btn--active" : ""
                        }`}
                        style={{
                          border: "var(--hairline) solid var(--border-strong)",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                        onClick={() => updateParam("cor", on ? null : c.id)}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: 14,
                            height: 14,
                            background: c.hex,
                            border: "1px solid var(--border-strong)",
                          }}
                        />
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <span className="vn-eyebrow">Tamanho</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {SIZES.map((s) => {
                    const on = activeSize === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        aria-pressed={on}
                        className={`vn-size-btn ${
                          on ? "vn-size-btn--active" : ""
                        }`}
                        onClick={() => updateParam("tamanho", on ? null : s)}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div
              style={{
                padding: "16px 24px 24px",
                borderTop: "var(--hairline) solid var(--border)",
                display: "flex",
                gap: 12,
              }}
            >
              <button
                type="button"
                className="vn-btn vn-btn--secondary"
                style={{ flex: 1 }}
                onClick={() => {
                  clearFilters();
                  setMobileFilterOpen(false);
                }}
              >
                Limpar
              </button>
              <button
                type="button"
                className="vn-btn"
                style={{ flex: 1 }}
                onClick={() => setMobileFilterOpen(false)}
              >
                Ver {countLabel}
              </button>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
