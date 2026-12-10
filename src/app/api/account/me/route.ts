import { NextResponse } from "next/server";
import {
  getCurrentUser,
  getOrdersForEmail,
  isGoogleOAuthConfigured,
} from "@/lib/auth";
import { sanitizeOrderForPublic } from "@/lib/orders-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const googleEnabled = isGoogleOAuthConfigured();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null, orders: [], googleEnabled });
  }

  const orders = await getOrdersForEmail(user.email);
  return NextResponse.json({
    user,
    orders: orders.map(sanitizeOrderForPublic),
    googleEnabled,
  });
}
