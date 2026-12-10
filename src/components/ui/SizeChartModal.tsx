"use client";

import { useEffect, useState } from "react";
import { SIZE_CHART } from "@/data/catalog";
import { CloseIcon } from "@/components/ui/Icons";

interface SizeChartModalProps {
  open: boolean;
  initialTab?: "oversized" | "regular";
  onClose: () => void;
}

export function SizeChartModal({
  open,
  initialTab = "oversized",
  onClose,
}: SizeChartModalProps) {
  const [tab, setTab] = useState<"oversized" | "regular">(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const rows = tab === "oversized" ? SIZE_CHART.oversized : SIZE_CHART.regular;
  const tip = tab === "oversized" ? SIZE_CHART.oversizedTip : SIZE_CHART.regularTip;

  return (
    <>
      <div className="vn-scrim" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="size-chart-title"
        className="vn-modal"
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <h2
            id="size-chart-title"
            className="t-h3"
            style={{ margin: 0, color: "var(--ink)" }}
          >
            Tabela de medidas
          </h2>
          <button
            type="button"
            className="vn-nav__icon-btn"
            aria-label="Fechar"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Modelagem"
          style={{
            display: "flex",
            gap: 8,
            borderBottom: "var(--hairline) solid var(--border)",
          }}
        >
          {(["oversized", "regular"] as const).map((key) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(key)}
                style={{
                  minHeight: 44,
                  padding: "0 16px",
                  border: 0,
                  borderBottom: active
                    ? "2px solid var(--ink)"
                    : "2px solid transparent",
                  marginBottom: -1,
                  background: "transparent",
                  color: active ? "var(--ink)" : "var(--stone)",
                  fontFamily: "var(--font-sans)",
                  fontSize: 14,
                  fontWeight: active ? 500 : 400,
                  cursor: "pointer",
                }}
              >
                {key === "oversized" ? "Oversized" : "Regular"}
              </button>
            );
          })}
        </div>

        <p
          style={{
            margin: 0,
            fontSize: 14,
            lineHeight: 1.55,
            color: "var(--text)",
          }}
        >
          {SIZE_CHART.note} {SIZE_CHART.modelRef}
        </p>

        <div
          style={{
            background: "var(--bg)",
            padding: 20,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px 32px",
          }}
        >
          <svg
            width="156"
            height="148"
            viewBox="0 0 180 170"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M66 20 Q90 32 114 20 L146 32 L164 68 L138 78 L130 58 L130 152 L50 152 L50 58 L42 78 L16 68 L34 32 Z"
              fill="var(--surface)"
              stroke="var(--ink)"
              strokeWidth="1.2"
            />
            <line
              x1="50"
              y1="92"
              x2="130"
              y2="92"
              stroke="var(--accent)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <text
              x="90"
              y="86"
              textAnchor="middle"
              fontFamily="Inter, Arial, sans-serif"
              fontSize="11"
              fontWeight="600"
              fill="var(--accent)"
            >
              A
            </text>
            <line
              x1="108"
              y1="24"
              x2="108"
              y2="152"
              stroke="var(--accent)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <text
              x="116"
              y="134"
              fontFamily="Inter, Arial, sans-serif"
              fontSize="11"
              fontWeight="600"
              fill="var(--accent)"
            >
              B
            </text>
            <line
              x1="146"
              y1="32"
              x2="164"
              y2="68"
              stroke="var(--accent)"
              strokeWidth="1.2"
            />
            <text
              x="166"
              y="48"
              fontFamily="Inter, Arial, sans-serif"
              fontSize="11"
              fontWeight="600"
              fill="var(--accent)"
            >
              C
            </text>
          </svg>
          <dl
            style={{
              margin: 0,
              display: "grid",
              gridTemplateColumns: "auto 1fr",
              gap: "8px 12px",
              fontSize: 13,
              lineHeight: 1.45,
            }}
          >
            <dt style={{ fontWeight: 600, color: "var(--accent)" }}>A</dt>
            <dd style={{ margin: 0 }}>Largura do peito (de cava a cava)</dd>
            <dt style={{ fontWeight: 600, color: "var(--accent)" }}>B</dt>
            <dd style={{ margin: 0 }}>Comprimento (do ombro à barra)</dd>
            <dt style={{ fontWeight: 600, color: "var(--accent)" }}>C</dt>
            <dd style={{ margin: 0 }}>Manga (da costura do ombro à barra)</dd>
          </dl>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table
            className="vn-tabular"
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 14,
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: "var(--hairline) solid var(--ink)",
                  textAlign: "left",
                }}
              >
                <th style={{ padding: "10px 8px 10px 0", fontWeight: 500, color: "var(--ink)" }}>
                  Tamanho
                </th>
                <th style={{ padding: "10px 8px", fontWeight: 500, color: "var(--ink)" }}>
                  A · Largura
                </th>
                <th style={{ padding: "10px 8px", fontWeight: 500, color: "var(--ink)" }}>
                  B · Comprimento
                </th>
                <th style={{ padding: "10px 0 10px 8px", fontWeight: 500, color: "var(--ink)" }}>
                  C · Manga
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.size}
                  style={{ borderBottom: "var(--hairline) solid var(--border)" }}
                >
                  <th
                    scope="row"
                    style={{
                      padding: "12px 8px 12px 0",
                      textAlign: "left",
                      fontWeight: 500,
                      color: "var(--ink)",
                    }}
                  >
                    {r.size}
                  </th>
                  <td style={{ padding: "12px 8px" }}>{r.largura} cm</td>
                  <td style={{ padding: "12px 8px" }}>{r.comprimento} cm</td>
                  <td style={{ padding: "12px 0 12px 8px" }}>{r.manga} cm</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p
          style={{
            margin: 0,
            fontSize: 13,
            lineHeight: 1.5,
            color: "var(--stone)",
          }}
        >
          {tip} Tolerância de até 2 cm por costura.
        </p>
      </div>
    </>
  );
}
