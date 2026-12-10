import type { OrderStatus } from "@/lib/orders-store";

interface OrderTimelineProps {
  status: OrderStatus;
  createdAt?: string;
  productionStartedAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  etaFallback?: string;
}

function formatShortDate(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function OrderTimeline({
  status,
  createdAt,
  productionStartedAt,
  shippedAt,
  deliveredAt,
  etaFallback = "Em até 10 dias úteis",
}: OrderTimelineProps) {
  const rankMap: Record<OrderStatus, number> = {
    awaiting_payment: 0,
    paid: 0,
    in_production: 1,
    shipped: 2,
    delivered: 3,
    cancelled: -1,
  };
  const currentRank = rankMap[status] ?? 0;

  const steps = [
    {
      label: "Pedido recebido",
      date: formatShortDate(createdAt) || "Confirmado",
    },
    {
      label: "Em produção",
      date:
        formatShortDate(productionStartedAt) ||
        (currentRank >= 1 ? "Em andamento" : "3 a 5 dias úteis após o pagamento"),
    },
    {
      label: "Enviado",
      date:
        formatShortDate(shippedAt) ||
        (currentRank >= 2 ? "Postado" : "Aguardando postagem"),
    },
    {
      label: "Entregue",
      date: formatShortDate(deliveredAt) || `Previsto · ${etaFallback}`,
    },
  ].map((step, index) => ({
    ...step,
    done: index < currentRank || (index === 3 && currentRank === 3),
    now: index === currentRank && currentRank !== 3,
    todo: index > currentRank,
    last: index === 3,
  }));

  return (
    <>
      <ol className="vn-timeline-desktop">
        {steps.map((s) => (
          <li
            key={s.label}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              paddingRight: 16,
            }}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              {s.done && (
                <span
                  aria-hidden="true"
                  style={{
                    flex: "none",
                    width: 10,
                    height: 10,
                    borderRadius: "var(--radius-full)",
                    background: "var(--ink)",
                  }}
                />
              )}
              {s.now && (
                <span
                  aria-hidden="true"
                  style={{
                    flex: "none",
                    width: 14,
                    height: 14,
                    borderRadius: "var(--radius-full)",
                    border: "2px solid var(--accent)",
                    background: "var(--surface)",
                  }}
                />
              )}
              {s.todo && (
                <span
                  aria-hidden="true"
                  style={{
                    flex: "none",
                    width: 10,
                    height: 10,
                    borderRadius: "var(--radius-full)",
                    border: "var(--hairline) solid var(--border-strong)",
                    background: "var(--surface)",
                  }}
                />
              )}
              {!s.last && (
                <span
                  aria-hidden="true"
                  style={{
                    flex: 1,
                    height: 1,
                    background: s.done ? "var(--ink)" : "var(--border)",
                    marginLeft: 8,
                  }}
                />
              )}
            </div>
            <span
              style={{
                fontSize: 14,
                fontWeight: s.now ? 600 : 500,
                color: s.todo ? "var(--stone)" : "var(--ink)",
              }}
            >
              {s.label}
            </span>
            <span style={{ fontSize: 12, color: "var(--stone)" }}>{s.date}</span>
          </li>
        ))}
      </ol>

      <ol className="vn-timeline-mobile">
        {steps.map((s) => (
          <li key={s.label} style={{ display: "flex", gap: 16 }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: 16,
              }}
            >
              {s.done && (
                <span
                  aria-hidden="true"
                  style={{
                    flex: "none",
                    width: 10,
                    height: 10,
                    marginTop: 4,
                    borderRadius: "var(--radius-full)",
                    background: "var(--ink)",
                  }}
                />
              )}
              {s.now && (
                <span
                  aria-hidden="true"
                  style={{
                    flex: "none",
                    width: 14,
                    height: 14,
                    marginTop: 2,
                    borderRadius: "var(--radius-full)",
                    border: "2px solid var(--accent)",
                    background: "var(--surface)",
                  }}
                />
              )}
              {s.todo && (
                <span
                  aria-hidden="true"
                  style={{
                    flex: "none",
                    width: 10,
                    height: 10,
                    marginTop: 4,
                    borderRadius: "var(--radius-full)",
                    border: "var(--hairline) solid var(--border-strong)",
                    background: "var(--surface)",
                  }}
                />
              )}
              {!s.last && (
                <span
                  aria-hidden="true"
                  style={{
                    flex: 1,
                    width: 1,
                    minHeight: 28,
                    background: s.done ? "var(--ink)" : "var(--border)",
                    margin: "4px 0",
                  }}
                />
              )}
            </div>
            <div
              style={{
                paddingBottom: s.last ? 0 : 20,
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              <span
                style={{
                  fontSize: 15,
                  fontWeight: s.now ? 600 : 500,
                  color: s.todo ? "var(--stone)" : "var(--ink)",
                }}
              >
                {s.label}
              </span>
              <span style={{ fontSize: 13, color: "var(--stone)" }}>
                {s.date}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
