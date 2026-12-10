import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { addWaitlistEmail } from "@/lib/orders-store";
import { checkRateLimit } from "@/lib/rate-limit";

const WaitlistSchema = z.object({
  slug: z.string().min(1),
  email: z.string().trim().email("Informe um e-mail válido."),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`waitlist:${ip}`, 10, 60_000).allowed) {
    return NextResponse.json(
      { error: "Tente novamente em alguns instantes." },
      { status: 429 },
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const parsed = WaitlistSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Informe um e-mail válido." },
      { status: 400 },
    );
  }

  await addWaitlistEmail(parsed.data.slug, parsed.data.email);
  return NextResponse.json({ ok: true });
}
