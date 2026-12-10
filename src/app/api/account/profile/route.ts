import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, updateUserProfile } from "@/lib/auth";
import { isValidCPF, onlyDigits } from "@/lib/commerce";

const AddressSchema = z.object({
  cep: z.string().trim().min(8).max(10),
  street: z.string().trim().min(2).max(160),
  number: z.string().trim().min(1).max(30),
  complement: z.string().trim().max(120).optional(),
  neighborhood: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().length(2),
});

const ProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional().or(z.literal("")),
  cpf: z.string().trim().max(18).optional().or(z.literal("")),
  whatsapp: z.string().trim().max(20).optional().or(z.literal("")),
  address: AddressSchema.nullable().optional(),
});

export async function PUT(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Faça login para continuar." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }

  const parsed = ProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Revise os dados informados." },
      { status: 400 },
    );
  }

  const cpfDigits = onlyDigits(parsed.data.cpf || "");
  if (cpfDigits && !isValidCPF(cpfDigits)) {
    return NextResponse.json({ error: "CPF inválido." }, { status: 400 });
  }

  const updated = await updateUserProfile(user.id, {
    name: parsed.data.name || null,
    cpf: cpfDigits || null,
    whatsapp: onlyDigits(parsed.data.whatsapp || "") || null,
    address: parsed.data.address
      ? {
          ...parsed.data.address,
          cep: onlyDigits(parsed.data.address.cep),
          state: parsed.data.address.state.toUpperCase(),
        }
      : null,
  });

  return NextResponse.json({ user: updated });
}
