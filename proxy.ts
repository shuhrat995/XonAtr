import { NextResponse, type NextRequest } from "next/server";

/**
 * Barcha API mutatsiyalari saytning o'z domenidan kelishini ta'minlaydi (CSRF himoyasi).
 * Cookie'lar SameSite=Lax, shuning uchun bu ikkinchi qatlam bo'lib xizmat qiladi.
 */
export function proxy(request: NextRequest) {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return NextResponse.next();

  const origin = request.headers.get("origin");
  if (!origin) {
    const fetchSite = request.headers.get("sec-fetch-site");
    if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
      return NextResponse.json({ error: "So'rov manbasi tasdiqlanmadi" }, { status: 403 });
    }
    return NextResponse.next();
  }

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  const proto = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  if (!host || origin !== `${proto}://${host}`) {
    return NextResponse.json({ error: "So'rov manbasi tasdiqlanmadi" }, { status: 403 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
