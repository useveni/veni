import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { onlyDigits } from "@/lib/commerce";
import { checkRateLimit } from "@/lib/rate-limit";
import { quoteShipping } from "@/lib/youdraw";

const QuoteSchema = z.object({
  cep: z.string().min(8),
  items: z
    .array(
      z.object({
        sku: z.string().optional(),
        quantity: z.number().int().positive().max(20),
      }),
    )
    .optional()
    .default([{ quantity: 1 }]),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`ship:${ip}`, 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Muitas consultas de frete. Tente em instantes." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }

  const parsed = QuoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Informe um CEP válido com 8 dígitos." },
      { status: 400 },
    );
  }

  const cepDigits = onlyDigits(parsed.data.cep);
  if (cepDigits.length !== 8) {
    return NextResponse.json(
      { error: "Informe um CEP válido com 8 dígitos." },
      { status: 400 },
    );
  }

  const options = await quoteShipping(cepDigits, parsed.data.items);
  return NextResponse.json({ cep: cepDigits, options });
}
