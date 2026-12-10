import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    mpPublicKey: process.env.NEXT_PUBLIC_MP_PUBLIC_KEY || "",
  });
}
