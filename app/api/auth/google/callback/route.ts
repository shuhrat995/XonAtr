import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  createUser,
  ensureUserRole,
  findUserByEmail,
  issueSession,
  normalizeEmail,
  publicUser,
  roleForEmail,
  setSessionCookie,
  touchUser,
} from "@/lib/account";
import {
  OAUTH_STATE_COOKIE,
  clearOAuthState,
  oauthStateCookieOptions,
  readOAuthState,
  redirectUri,
  siteOrigin,
  verifyGoogleIdToken,
} from "@/lib/google";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

function fail(origin: string, code: string) {
  const response = NextResponse.redirect(`${origin}/kirish?xato=${code}`);
  response.cookies.set(OAUTH_STATE_COOKIE, "", oauthStateCookieOptions(0));
  return response;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = siteOrigin(request);
  const jar = await cookies();
  const cookieToken = jar.get(OAUTH_STATE_COOKIE)?.value;
  const cookieState = await readOAuthState(cookieToken);

  if (url.searchParams.get("error")) return fail(origin, "google_bekor");
  if (!cookieState || !cookieToken) return fail(origin, "state_yaroqsiz");

  const state = url.searchParams.get("state") ?? "";
  if (state !== cookieToken) return fail(origin, "state_yaroqsiz");

  const code = url.searchParams.get("code") ?? "";
  if (!code) return fail(origin, "kod_yoq");

  const limit = await rateLimit(`google-callback:${clientIp(request)}`, 30, 600);
  if (!limit.ok) return fail(origin, "juda_kop");

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID ?? "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
        redirect_uri: redirectUri(request),
        grant_type: "authorization_code",
        code_verifier: cookieState.verifier,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    if (!tokenRes.ok) {
      console.error("google_token_failed", tokenRes.status, (await tokenRes.text()).slice(0, 300));
      return fail(origin, "google_token");
    }

    const tokens = (await tokenRes.json()) as { id_token?: string; access_token?: string };
    if (!tokens.id_token) return fail(origin, "google_token");

    const verified = await verifyGoogleIdToken(tokens.id_token, {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      nonce: cookieState.nonce,
      accessToken: tokens.access_token,
    });
    if (!verified.ok) {
      console.warn("google_id_token_rejected", verified.reason);
      const map = {
        issuer_yaroqsiz: "issuer_yaroqsiz",
        aud_yaroqsiz: "aud_yaroqsiz",
        token_muddati: "token_muddati",
        state_yaroqsiz: "state_yaroqsiz",
        email_tasdiqlanmagan: "email_tasdiqlanmagan",
      } as const;
      return fail(origin, map[verified.reason as keyof typeof map] ?? "token_yaroqsiz");
    }

    const claims = verified.claims;
    const email = normalizeEmail(claims.email ?? "");

    let user = await findUserByEmail(email);
    if (!user) {
      user = await createUser({
        email,
        name: claims.name?.slice(0, 120) || email.split("@")[0],
        provider: "google",
        avatar: claims.picture ?? null,
        // Email Google tomonidan tasdiqlangan, shuning uchun ADMIN_EMAILS ishlaydi.
        role: roleForEmail(email),
      });
    } else {
      await touchUser(user.id, {
        name: user.name ? undefined : claims.name?.slice(0, 120),
        avatar: claims.picture ?? null,
      });
      const role = await ensureUserRole(user.id, email);
      user = { ...user, role, provider: user.provider || "google", avatar: user.avatar ?? claims.picture ?? null };
    }

    const token = await issueSession(user.id);
    const redirectTo = new URL(cookieState.next || "/profil", origin);
    const response = NextResponse.redirect(redirectTo.toString());
    setSessionCookie(response, token);
    response.cookies.set(OAUTH_STATE_COOKIE, "", oauthStateCookieOptions(0));
    console.info("google_login_ok", publicUser(user).id);
    return response;
  } catch (err) {
    console.error("google_callback_failed", err);
    await clearOAuthState();
    return NextResponse.redirect(`${origin}/kirish?xato=google_umumiy`);
  }
}
