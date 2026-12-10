"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export default function EntrarPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [nextPath, setNextPath] = useState("/conta");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = params.get("next");
    if (next && next.startsWith("/")) setNextPath(next);
    const erro = params.get("erro");
    if (erro) {
      setErrorMsg("Não foi possível concluir o login com Google. Tente novamente ou use o código por e-mail.");
    }

    fetch("/api/account/me")
      .then((r) => r.json())
      .then((d: { user?: { id: string } | null; googleEnabled?: boolean }) => {
        if (d.user) {
          router.replace(next && next.startsWith("/") ? next : "/conta");
          return;
        }
        setGoogleEnabled(Boolean(d.googleEnabled));
      })
      .catch(() => {});
  }, [router]);

  const handleRequestCode = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Não foi possível enviar o código.");
        return;
      }
      setStep("code");
      setInfoMsg(`Enviamos um código de 6 dígitos para ${email.trim()}.`);
    } catch {
      setErrorMsg("Falha na comunicação com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = (await res.json()) as { user?: { id: string }; error?: string };
      if (!res.ok || !data.user) {
        setErrorMsg(data.error || "Código inválido ou expirado.");
        return;
      }
      await refreshUser();
      router.push(nextPath);
      router.refresh();
    } catch {
      setErrorMsg("Falha na comunicação com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main
        className="vn-container"
        style={{ paddingTop: 56, paddingBottom: 88, maxWidth: 460 }}
      >
        <p className="t-kicker" style={{ margin: "0 0 8px", color: "var(--stone)" }}>
          MINHA CONTA
        </p>
        <h1 className="t-h1" style={{ margin: "0 0 12px", color: "var(--ink)" }}>
          Entrar na Veni
        </h1>
        <p style={{ margin: "0 0 28px", fontSize: 15, color: "var(--stone)", lineHeight: 1.6 }}>
          Acompanhe seus pedidos e salve seu endereço para finalizar mais rápido, sem senha.
        </p>

        {errorMsg && (
          <div
            role="alert"
            style={{
              padding: "12px 14px",
              marginBottom: 20,
              border: "var(--hairline) solid var(--accent)",
              background: "var(--surface)",
              color: "var(--accent)",
              fontSize: 13,
            }}
          >
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div
            style={{
              padding: "12px 14px",
              marginBottom: 20,
              border: "var(--hairline) solid var(--border)",
              background: "var(--surface)",
              color: "var(--ink)",
              fontSize: 13,
            }}
          >
            {infoMsg}
          </div>
        )}

        {step === "email" ? (
          <form
            onSubmit={handleRequestCode}
            style={{ display: "flex", flexDirection: "column", gap: 16 }}
          >
            <div className="vn-field">
              <label htmlFor="auth-email" className="vn-field__label">
                E-mail
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                className="vn-field__input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="vn-btn vn-btn--lg vn-btn--block"
            >
              {loading ? "Enviando código..." : "Receber código por e-mail"}
            </button>
          </form>
        ) : (
          <form
            onSubmit={handleVerifyCode}
            style={{ display: "flex", flexDirection: "column", gap: 16 }}
          >
            <div className="vn-field">
              <label htmlFor="auth-code" className="vn-field__label">
                Código de 6 dígitos
              </label>
              <input
                id="auth-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                className="vn-field__input vn-tabular"
                style={{ letterSpacing: "0.22em", fontSize: 20, textAlign: "center" }}
              />
            </div>

            <button
              type="submit"
              disabled={loading || code.length !== 6}
              className="vn-btn vn-btn--lg vn-btn--block"
            >
              {loading ? "Verificando..." : "Entrar"}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("email");
                setCode("");
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              style={{
                background: "transparent",
                border: 0,
                padding: "8px 0",
                fontSize: 13,
                color: "var(--stone)",
                textDecoration: "underline",
                cursor: "pointer",
              }}
            >
              Usar outro e-mail
            </button>
          </form>
        )}

        {googleEnabled && (
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                margin: "24px 0",
                color: "var(--stone)",
                fontSize: 12,
              }}
            >
              <span style={{ flex: 1, height: 1, background: "var(--border)" }} />
              <span>OU</span>
              <span style={{ flex: 1, height: 1, background: "var(--border)" }} />
            </div>

            <a
              href={`/api/auth/google?next=${encodeURIComponent(nextPath)}`}
              className="vn-btn vn-btn--secondary vn-btn--lg vn-btn--block"
              style={{ textDecoration: "none", textAlign: "center" }}
            >
              Continuar com Google
            </a>
          </>
        )}

        <p style={{ marginTop: 28, fontSize: 13, color: "var(--stone)" }}>
          Prefere só consultar um pedido específico?{" "}
          <Link href="/rastrear" style={{ color: "var(--ink)" }}>
            Rastrear por código
          </Link>
        </p>
      </main>
      <Footer />
    </>
  );
}
