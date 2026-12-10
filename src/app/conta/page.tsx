"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import {
  formatBRL,
  formatCEP,
  formatCPF,
  formatPhone,
  onlyDigits,
} from "@/lib/commerce";

interface SavedAddress {
  cep: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
}

interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  cpf: string | null;
  whatsapp: string | null;
  address: SavedAddress | null;
}

interface PublicOrder {
  code: string;
  status: string;
  createdAt: string;
  totals: { total: number };
  shipping: { trackingCode?: string; carrier?: string };
  items: { name: string; colorLabel: string; size: string; quantity: number }[];
}

const STATUS_LABEL: Record<string, string> = {
  awaiting_payment: "Aguardando pagamento",
  paid: "Pagamento confirmado",
  in_production: "Em produção",
  shipped: "Enviado",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

export default function ContaPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<PublicOrder[]>([]);

  // Profile form state
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [cep, setCep] = useState("");
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [complement, setComplement] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [stateUf, setStateUf] = useState("");

  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/account/me")
      .then((r) => r.json())
      .then((d: { user?: UserProfile | null; orders?: PublicOrder[] }) => {
        if (!d.user) {
          router.replace("/entrar?next=/conta");
          return;
        }
        setUser(d.user);
        setOrders(d.orders || []);
        setName(d.user.name || "");
        setCpf(d.user.cpf ? formatCPF(d.user.cpf) : "");
        setWhatsapp(d.user.whatsapp ? formatPhone(d.user.whatsapp) : "");
        if (d.user.address) {
          setCep(formatCEP(d.user.address.cep));
          setStreet(d.user.address.street);
          setNumber(d.user.address.number);
          setComplement(d.user.address.complement || "");
          setNeighborhood(d.user.address.neighborhood);
          setCity(d.user.address.city);
          setStateUf(d.user.address.state);
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  // Auto-fill address via ViaCEP when 8 digits entered
  useEffect(() => {
    const digits = onlyDigits(cep);
    if (digits.length !== 8) return;
    let cancelled = false;
    fetch(`https://viacep.com.br/ws/${digits}/json/`)
      .then((r) => r.json())
      .then(
        (v: {
          erro?: boolean;
          logradouro?: string;
          bairro?: string;
          localidade?: string;
          uf?: string;
        }) => {
          if (cancelled || v.erro) return;
          if (v.logradouro) setStreet(v.logradouro);
          if (v.bairro) setNeighborhood(v.bairro);
          if (v.localidade) setCity(v.localidade);
          if (v.uf) setStateUf(v.uf);
        },
      )
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [cep]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaveMsg(null);
    setErrorMsg(null);
    setSaving(true);

    const hasAddress = Boolean(onlyDigits(cep) || street.trim());
    try {
      const res = await fetch("/api/account/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          cpf,
          whatsapp,
          address: hasAddress
            ? {
                cep: onlyDigits(cep),
                street,
                number,
                complement,
                neighborhood,
                city,
                state: stateUf.trim().toUpperCase(),
              }
            : null,
        }),
      });
      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Não foi possível salvar os dados.");
        return;
      }
      if (data.user) setUser(data.user);
      setSaveMsg("Dados salvos. Eles serão preenchidos automaticamente no checkout.");
    } catch {
      setErrorMsg("Falha na comunicação com o servidor.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  if (loading || !user) {
    return (
      <>
        <Navbar />
        <main className="vn-container" style={{ paddingTop: 64, paddingBottom: 96 }}>
          <p style={{ color: "var(--stone)" }}>Carregando sua conta…</p>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="vn-container" style={{ paddingTop: 48, paddingBottom: 88 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 16,
            paddingBottom: 24,
            borderBottom: "var(--hairline) solid var(--border)",
            marginBottom: 40,
          }}
        >
          <div>
            <p className="t-kicker" style={{ margin: "0 0 6px", color: "var(--stone)" }}>
              MINHA CONTA
            </p>
            <h1 className="t-h1" style={{ margin: 0, color: "var(--ink)" }}>
              {user.name || user.email}
            </h1>
            {user.name && (
              <p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--stone)" }}>
                {user.email}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="vn-btn vn-btn--secondary vn-btn--sm"
          >
            Sair da conta
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 48,
            alignItems: "start",
          }}
        >
          {/* Meus pedidos */}
          <section>
            <h2 className="t-h2" style={{ margin: "0 0 20px", color: "var(--ink)" }}>
              Meus pedidos
            </h2>

            {orders.length === 0 ? (
              <div
                style={{
                  padding: 24,
                  background: "var(--surface)",
                  border: "var(--hairline) solid var(--border)",
                }}
              >
                <p style={{ margin: "0 0 16px", fontSize: 14, color: "var(--stone)" }}>
                  Você ainda não tem pedidos vinculados ao e-mail <strong>{user.email}</strong>.
                </p>
                <Link href="/colecao/todos" className="vn-btn vn-btn--sm">
                  Explorar peças
                </Link>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {orders.map((order) => (
                  <article
                    key={order.code}
                    style={{
                      padding: 20,
                      background: "var(--surface)",
                      border: "var(--hairline) solid var(--border)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                      }}
                    >
                      <strong className="vn-tabular" style={{ fontSize: 15, color: "var(--ink)" }}>
                        Pedido #{order.code}
                      </strong>
                      <span
                        style={{
                          fontSize: 12,
                          padding: "4px 8px",
                          border: "var(--hairline) solid var(--border)",
                          color: "var(--ink)",
                        }}
                      >
                        {STATUS_LABEL[order.status] || order.status}
                      </span>
                    </div>

                    <div style={{ fontSize: 13, color: "var(--stone)" }}>
                      {new Date(order.createdAt).toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      · <strong className="vn-tabular">{formatBRL(order.totals.total)}</strong>
                    </div>

                    <ul
                      style={{
                        margin: "4px 0",
                        padding: 0,
                        listStyle: "none",
                        fontSize: 13,
                        color: "var(--ink)",
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                      }}
                    >
                      {order.items.map((it, idx) => (
                        <li key={idx}>
                          {it.quantity}× {it.name} ({it.colorLabel} · {it.size})
                        </li>
                      ))}
                    </ul>

                    {order.shipping.trackingCode && (
                      <div style={{ fontSize: 12, color: "var(--stone)" }}>
                        Rastreio: <strong>{order.shipping.trackingCode}</strong>
                      </div>
                    )}

                    <div style={{ display: "flex", gap: 16, marginTop: 4 }}>
                      <Link
                        href={`/pedido/${order.code}`}
                        style={{ fontSize: 13, color: "var(--ink)", textDecoration: "underline" }}
                      >
                        Ver detalhes
                      </Link>
                      <Link
                        href={`/rastrear?codigo=${order.code}`}
                        style={{ fontSize: 13, color: "var(--stone)", textDecoration: "underline" }}
                      >
                        Acompanhar entrega
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Meus dados e endereço */}
          <section id="dados">
            <h2 className="t-h2" style={{ margin: "0 0 20px", color: "var(--ink)" }}>
              Dados e endereço salvo
            </h2>

            {errorMsg && (
              <div
                role="alert"
                style={{
                  padding: "12px 14px",
                  marginBottom: 16,
                  border: "var(--hairline) solid var(--accent)",
                  color: "var(--accent)",
                  fontSize: 13,
                }}
              >
                {errorMsg}
              </div>
            )}

            {saveMsg && (
              <div
                style={{
                  padding: "12px 14px",
                  marginBottom: 16,
                  border: "var(--hairline) solid var(--border)",
                  background: "var(--surface)",
                  color: "var(--ink)",
                  fontSize: 13,
                }}
              >
                {saveMsg}
              </div>
            )}

            <form
              onSubmit={handleSaveProfile}
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <div className="vn-field">
                <label htmlFor="acc-name" className="vn-field__label">
                  Nome completo
                </label>
                <input
                  id="acc-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="vn-field__input"
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="vn-field">
                  <label htmlFor="acc-cpf" className="vn-field__label">
                    CPF
                  </label>
                  <input
                    id="acc-cpf"
                    type="text"
                    value={cpf}
                    onChange={(e) => setCpf(formatCPF(e.target.value))}
                    className="vn-field__input"
                  />
                </div>
                <div className="vn-field">
                  <label htmlFor="acc-whatsapp" className="vn-field__label">
                    WhatsApp
                  </label>
                  <input
                    id="acc-whatsapp"
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(formatPhone(e.target.value))}
                    className="vn-field__input"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 12 }}>
                <div className="vn-field">
                  <label htmlFor="acc-cep" className="vn-field__label">
                    CEP
                  </label>
                  <input
                    id="acc-cep"
                    type="text"
                    value={cep}
                    onChange={(e) => setCep(formatCEP(e.target.value))}
                    className="vn-field__input"
                  />
                </div>
                <div className="vn-field">
                  <label htmlFor="acc-street" className="vn-field__label">
                    Rua / Avenida
                  </label>
                  <input
                    id="acc-street"
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="vn-field__input"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: 12 }}>
                <div className="vn-field">
                  <label htmlFor="acc-number" className="vn-field__label">
                    Número
                  </label>
                  <input
                    id="acc-number"
                    type="text"
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                    className="vn-field__input"
                  />
                </div>
                <div className="vn-field">
                  <label htmlFor="acc-complement" className="vn-field__label">
                    Complemento
                  </label>
                  <input
                    id="acc-complement"
                    type="text"
                    value={complement}
                    onChange={(e) => setComplement(e.target.value)}
                    className="vn-field__input"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 72px", gap: 12 }}>
                <div className="vn-field">
                  <label htmlFor="acc-neighborhood" className="vn-field__label">
                    Bairro
                  </label>
                  <input
                    id="acc-neighborhood"
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="vn-field__input"
                  />
                </div>
                <div className="vn-field">
                  <label htmlFor="acc-city" className="vn-field__label">
                    Cidade
                  </label>
                  <input
                    id="acc-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="vn-field__input"
                  />
                </div>
                <div className="vn-field">
                  <label htmlFor="acc-uf" className="vn-field__label">
                    UF
                  </label>
                  <input
                    id="acc-uf"
                    type="text"
                    maxLength={2}
                    value={stateUf}
                    onChange={(e) => setStateUf(e.target.value.toUpperCase())}
                    className="vn-field__input"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="vn-btn vn-btn--lg"
                style={{ marginTop: 8 }}
              >
                {saving ? "Salvando..." : "Salvar dados"}
              </button>
            </form>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
