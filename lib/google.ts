import crypto from "node:crypto";
import { cookies } from "next/headers";

export const OAUTH_STATE_COOKIE = "xonatir_oauth";
const STATE_TTL_SECONDS = 600;

function secret() {
  const value = process.env.AUTH_SECRET;
  if (value) return value;
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET environment variable is required");
  return "xonatir-atelier-dev-secret-change-me";
}

function sign(payload: string) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}

function base64url(value: Buffer) {
  return value.toString("base64url");
}

export function googleConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

/**
 * OAuth redirect va qaytish manzili. Productionda sozlangan domen ishlatiladi;
 * lokal (loopback) ishlab chiqishda esa haqiqiy so'rov origin'i ustuvor — shunda
 * server 3000, 3100 yoki boshqa portda ochilganda ham redirect URI to'g'ri bo'ladi.
 */
export function siteOrigin(request: Request) {
  const url = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? url.host;
  const proto = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  const requestOrigin = `${proto}://${host}`;

  const configured = (process.env.NEXT_PUBLIC_SITE_URL || process.env.APP_ORIGIN || "").replace(/\/+$/, "");
  if (!configured) return requestOrigin;

  try {
    const configuredUrl = new URL(configured);
    const configuredHost = configuredUrl.hostname.toLowerCase();
    const requestHost = new URL(requestOrigin).hostname.toLowerCase();
    if (LOOPBACK_HOSTS.has(configuredHost) && LOOPBACK_HOSTS.has(requestHost)) return requestOrigin;
  } catch {
    /* noto'g'ri sozlangan URL bo'lsa, so'rov origin'i ishlatiladi */
    return requestOrigin;
  }

  return configured;
}

export function redirectUri(request: Request) {
  return `${siteOrigin(request)}/api/auth/google/callback`;
}

export type OAuthState = { nonce: string; next: string; verifier: string; exp: number };

export async function createOAuthState(next: string) {
  const nonce = crypto.randomBytes(16).toString("base64url");
  const verifier = crypto.randomBytes(32).toString("base64url");
  const payload: OAuthState = { nonce, next, verifier, exp: Date.now() + STATE_TTL_SECONDS * 1000 };
  const body = base64url(Buffer.from(JSON.stringify(payload)));
  const token = `${body}.${sign(body)}`;

  const challenge = base64url(crypto.createHash("sha256").update(verifier).digest());
  const jar = await cookies();
  jar.set(OAUTH_STATE_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: STATE_TTL_SECONDS,
  });

  return { token, challenge, nonce };
}

export async function readOAuthState(token: string | null | undefined): Promise<OAuthState | null> {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = sign(body);
  if (
    expected.length !== signature.length ||
    !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
  ) {
    return null;
  }
  try {
    const state = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as OAuthState;
    if (!state.exp || state.exp < Date.now()) return null;
    return state;
  } catch {
    return null;
  }
}

export function oauthStateCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export async function clearOAuthState() {
  const jar = await cookies();
  jar.set(OAUTH_STATE_COOKIE, "", oauthStateCookieOptions(0));
}

type GoogleJwk = { kid?: string; kty?: string; n?: string; e?: string };

let jwksCache: { keys: GoogleJwk[]; at: number } | null = null;

async function googleKeys(force = false): Promise<GoogleJwk[]> {
  if (!force && jwksCache && Date.now() - jwksCache.at < 60 * 60 * 1000) return jwksCache.keys;
  const res = await fetch("https://www.googleapis.com/oauth2/v3/certs", {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`google_jwks_${res.status}`);
  const data = (await res.json()) as { keys?: GoogleJwk[] };
  const keys = Array.isArray(data.keys) ? data.keys : [];
  jwksCache = { keys, at: Date.now() };
  return keys;
}

export type GoogleClaims = {
  iss?: string;
  aud?: string | string[];
  azp?: string;
  sub?: string;
  email?: string;
  email_verified?: boolean | string;
  name?: string;
  picture?: string;
  exp?: number;
  iat?: number;
  nbf?: number;
  nonce?: string;
  at_hash?: string;
};

export type GoogleVerifyFailure =
  | "imzo_yaroqsiz"
  | "issuer_yaroqsiz"
  | "aud_yaroqsiz"
  | "token_muddati"
  | "state_yaroqsiz"
  | "email_tasdiqlanmagan"
  | "at_hash_yaroqsiz";

export type GoogleVerifyResult = { ok: true; claims: GoogleClaims } | { ok: false; reason: GoogleVerifyFailure };

/** OIDC: at_hash = base64url(SHA-256(access_token) ning chap yarmi). */
function atHashMatches(atHash: string, accessToken: string) {
  const digest = crypto.createHash("sha256").update(accessToken).digest();
  const expected = digest.subarray(0, digest.length / 2).toString("base64url");
  if (expected.length !== atHash.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(atHash));
}

export async function verifyGoogleIdToken(
  token: string,
  options: { clientId: string; nonce: string; accessToken?: string },
): Promise<GoogleVerifyResult> {
  const parts = token.split(".");
  if (parts.length !== 3) return { ok: false, reason: "imzo_yaroqsiz" };
  const [headerB64, payloadB64, signatureB64] = parts;

  let header: { alg?: string; kid?: string };
  try {
    header = JSON.parse(Buffer.from(headerB64, "base64url").toString("utf8"));
  } catch {
    return { ok: false, reason: "imzo_yaroqsiz" };
  }
  if (header.alg !== "RS256" || !header.kid) return { ok: false, reason: "imzo_yaroqsiz" };

  let claims: GoogleClaims;
  try {
    let keys = await googleKeys();
    let jwk = keys.find((key) => key.kid === header.kid && key.kty === "RSA");
    if (!jwk) {
      keys = await googleKeys(true); // Google kalitlarni yangilagan bo'lishi mumkin
      jwk = keys.find((key) => key.kid === header.kid && key.kty === "RSA");
    }
    if (!jwk?.n || !jwk.e) return { ok: false, reason: "imzo_yaroqsiz" };

    const publicKey = crypto.createPublicKey({ key: { kty: "RSA", n: jwk.n, e: jwk.e }, format: "jwk" });
    const valid = crypto.verify(
      "RSA-SHA256",
      Buffer.from(`${headerB64}.${payloadB64}`),
      publicKey,
      Buffer.from(signatureB64, "base64url"),
    );
    if (!valid) return { ok: false, reason: "imzo_yaroqsiz" };
    claims = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as GoogleClaims;
  } catch (err) {
    console.error("google_id_token_verify_failed", err);
    return { ok: false, reason: "imzo_yaroqsiz" };
  }

  if (claims.iss !== "https://accounts.google.com" && claims.iss !== "accounts.google.com") {
    return { ok: false, reason: "issuer_yaroqsiz" };
  }
  const audience = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audience.includes(options.clientId)) return { ok: false, reason: "aud_yaroqsiz" };
  if (claims.azp && claims.azp !== options.clientId) return { ok: false, reason: "aud_yaroqsiz" };

  const now = Math.floor(Date.now() / 1000);
  if (!claims.exp || claims.exp <= now) return { ok: false, reason: "token_muddati" };
  if (claims.iat && claims.iat > now + 300) return { ok: false, reason: "token_muddati" };
  if (claims.nbf && claims.nbf > now + 60) return { ok: false, reason: "token_muddati" };

  if (!claims.nonce || claims.nonce !== options.nonce) return { ok: false, reason: "state_yaroqsiz" };

  const emailVerified = claims.email_verified === true || claims.email_verified === "true";
  if (!claims.email || !emailVerified) return { ok: false, reason: "email_tasdiqlanmagan" };

  if (claims.at_hash && options.accessToken && !atHashMatches(claims.at_hash, options.accessToken)) {
    return { ok: false, reason: "at_hash_yaroqsiz" };
  }

  return { ok: true, claims };
}

export function safeNext(value: unknown, fallback = "/profil") {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw || raw.length > 300) return fallback;
  try {
    const base = "https://xonatir.invalid";
    const url = new URL(raw, base);
    if (url.origin !== base) return fallback;
    const next = `${url.pathname}${url.search}${url.hash}`;
    return next.length <= 300 ? next : fallback;
  } catch {
    return fallback;
  }
}
