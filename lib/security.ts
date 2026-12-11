/**
 * Brauzerdan kelgan mutatsiya so'rovlari aynan shu saytdan bo'lishini tekshiradi.
 * SameSite=Lax cookie bilan birga CSRF hujumlarini to'sadi.
 */
export function isSameOrigin(request: Request) {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return true;

  const origin = request.headers.get("origin");
  if (!origin) {
    // Origin yo'q bo'lsa, brauzer yuboradigan Sec-Fetch-Site bilan tekshiramiz.
    const fetchSite = request.headers.get("sec-fetch-site");
    if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") return false;
    return true; // server-to-server, curl yoki eski brauzerlar
  }
  try {
    const originUrl = new URL(origin);
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
    const proto = request.headers.get("x-forwarded-proto") ?? originUrl.protocol.replace(":", "");
    return `${proto}://${host}` === originUrl.origin;
  } catch {
    return false;
  }
}

export function forbidden(message = "So'rov manbasi tasdiqlanmadi") {
  return Response.json({ error: message }, { status: 403 });
}

export function tooMany(retryAfter: number, message = "Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring.") {
  return Response.json({ error: message }, { status: 429, headers: { "Retry-After": String(retryAfter) } });
}

export function noStoreJson(data: unknown, init: ResponseInit = {}) {
  const headers = new Headers(init.headers);
  if (!headers.has("Cache-Control")) headers.set("Cache-Control", "no-store, private");
  return Response.json(data, { ...init, headers });
}
