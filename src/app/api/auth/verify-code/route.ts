import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyEmailLoginCode } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const Schema = z.object({
  email: z.string().trim().email(),
  code: z.string().trim().min(6).max(6),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`auth-verify:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Muitas tentativas. Aguarde um minuto." },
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
      { error: "Informe o e-mail e o código de 6 dígitos." },
      { status: 400 },
    );
  }

  const user = await verifyEmailLoginCode(parsed.data.email, parsed.data.code);
  if (!user) {
    return NextResponse.json(
      { error: "Código inválido ou expirado. Solicite um novo código." },
      { status: 401 },
    );
  }

  return NextResponse.json({ user });
}
