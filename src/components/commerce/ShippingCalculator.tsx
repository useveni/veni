"use client";

import { useState, type FormEvent } from "react";
import { formatBRL, formatCEP, onlyDigits } from "@/lib/commerce";
import type { ShippingOption } from "@/lib/youdraw";

interface ShippingCalculatorProps {
  sku?: string;
}

export function ShippingCalculator({ sku }: ShippingCalculatorProps) {
  const [cep, setCep] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [options, setOptions] = useState<ShippingOption[] | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const digits = onlyDigits(cep);
    if (digits.length !== 8) {
      setError("Informe um CEP com 8 dígitos.");
      setOptions(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/shipping/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cep: digits,
          items: [{ sku, quantity: 1 }],
        }),
      });
      const data = (await res.json()) as {
        options?: ShippingOption[];
        error?: string;
      };
      if (!res.ok || !data.options) {
        setError(data.error || "Não foi possível calcular o frete.");
        setOptions(null);
      } else {
        setOptions(data.options);
      }
    } catch {
      setError("Falha ao consultar frete. Tente novamente.");
      setOptions(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <label htmlFor="cep-prod" className="vn-field__label">
        Frete e prazo
      </label>
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8 }}>
        <input
          id="cep-prod"
          inputMode="numeric"
          placeholder="00000-000"
          value={cep}
          onChange={(e) => setCep(formatCEP(e.target.value))}
          className="vn-field__input"
          style={{ flex: 1, minWidth: 0 }}
        />
        <button
          type="submit"
          disabled={loading}
          className="vn-btn vn-btn--secondary"
          style={{ minHeight: 48, padding: "0 20px" }}
        >
          {loading ? "Calculando" : "Calcular"}
        </button>
      </form>

      {error && (
        <p style={{ margin: 0, fontSize: 13, color: "var(--accent)" }}>
          {error}
        </p>
      )}

      {options && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {options.map((opt) => (
            <div
              key={opt.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
                padding: "14px 16px",
                background: "var(--surface)",
                fontSize: 14,
                lineHeight: 1.45,
              }}
            >
              <span style={{ color: "var(--ink)" }}>
                <strong>{opt.label}</strong> · {opt.etaText}
              </span>
              <span
                className="vn-tabular"
                style={{
                  fontWeight: 500,
                  color: "var(--ink)",
                  whiteSpace: "nowrap",
                }}
              >
                {formatBRL(opt.price)}
              </span>
            </div>
          ))}
          <p
            style={{
              margin: 0,
              fontSize: 13,
              lineHeight: 1.45,
              color: "var(--stone)",
            }}
          >
            O prazo já soma produção e transporte. Frete grátis acima de R$
            249,00.
          </p>
        </div>
      )}
    </div>
  );
}
