import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requestEmailLoginCode } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const Schema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`auth-code:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Muitas tentativas. Aguarde um minuto e tente novamente." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }

  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "E-mail inválido." },
      { status: 400 },
    );
  }

  try {
    await requestEmailLoginCode(parsed.data.email);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[Auth] Erro ao enviar código:", err);
    return NextResponse.json(
      { error: "Não foi possível enviar o código agora. Tente novamente." },
      { status: 500 },
    );
  }
}
