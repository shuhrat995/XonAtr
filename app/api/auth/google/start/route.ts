import { NextResponse } from "next/server";
import { createOAuthState, googleConfigured, redirectUri, safeNext, siteOrigin } from "@/lib/google";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next") ?? undefined);
  const origin = siteOrigin(request);

  if (!googleConfigured()) {
    return NextResponse.redirect(`${origin}/kirish?xato=google_sozlanmagan`);
  }

  const limit = await rateLimit(`google-start:${clientIp(request)}`, 25, 600);
  if (!limit.ok) {
    return NextResponse.redirect(`${origin}/kirish?xato=juda_kop`);
  }

  try {
    const { token, challenge, nonce } = await createOAuthState(next);
    const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authUrl.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID ?? "");
    authUrl.searchParams.set("redirect_uri", redirectUri(request));
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("scope", "openid email profile");
    authUrl.searchParams.set("state", token);
    authUrl.searchParams.set("nonce", nonce);
    authUrl.searchParams.set("code_challenge", challenge);
    authUrl.searchParams.set("code_challenge_method", "S256");
    authUrl.searchParams.set("prompt", "select_account");
    authUrl.searchParams.set("access_type", "online");

    return NextResponse.redirect(authUrl.toString());
  } catch (err) {
    console.error("google_start_failed", err);
    return NextResponse.redirect(`${origin}/kirish?xato=google_sozlanmagan`);
  }
}
