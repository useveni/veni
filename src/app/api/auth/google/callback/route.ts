import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import {
  createSessionForUser,
  isGoogleOAuthConfigured,
  upsertUserByEmail,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    request.nextUrl.origin;

  if (!isGoogleOAuthConfigured()) {
    return NextResponse.redirect(`${siteUrl}/entrar?erro=google_indisponivel`);
  }

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const cookieStore = await cookies();
  const saved = cookieStore.get("veni_oauth_state")?.value || "";
  cookieStore.delete("veni_oauth_state");

  const [expectedState, rawNext] = saved.split(":");
  const nextPath = rawNext && rawNext.startsWith("/") ? rawNext : "/conta";

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(`${siteUrl}/entrar?erro=oauth_invalido`);
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
        client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
        redirect_uri: `${siteUrl}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${siteUrl}/entrar?erro=oauth_token`);
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(`${siteUrl}/entrar?erro=oauth_token`);
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
      signal: AbortSignal.timeout(10000),
    });

    if (!userRes.ok) {
      return NextResponse.redirect(`${siteUrl}/entrar?erro=oauth_perfil`);
    }

    const profile = (await userRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    if (!profile.email || profile.email_verified === false) {
      return NextResponse.redirect(`${siteUrl}/entrar?erro=email_nao_verificado`);
    }

    const user = await upsertUserByEmail(profile.email, {
      name: profile.name || null,
      googleSub: profile.sub || null,
    });
    await createSessionForUser(user.id);

    return NextResponse.redirect(`${siteUrl}${nextPath}`);
  } catch (err) {
    console.error("[Auth Google] Erro no callback:", err);
    return NextResponse.redirect(`${siteUrl}/entrar?erro=oauth_erro`);
  }
}
