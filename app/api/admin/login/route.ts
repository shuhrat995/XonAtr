import { NextResponse } from "next/server";
import { adminLoginConfigured, adminLoginEmail, verifyAdminLogin } from "@/lib/admin-auth";
import { createUser, ensureUserRole, findUserByEmail, issueSession, setSessionCookie } from "@/lib/account";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { forbidden, isSameOrigin, tooMany } from "@/lib/security";

export const dynamic = "force-dynamic";

/**
 * Atelye uchun alohida login/parol. Muvaffaqiyatli kirishda oddiy sayt sessiyasi
 * (`xonatir_session`) beriladi — admin huquqi `role = admin` orqali ishlaydi.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return forbidden();
  const limit = await rateLimit(`admin-login:${clientIp(request)}`, 10, 600);
  if (!limit.ok) return tooMany(limit.retryAfter);

  const body = await request.json().catch(() => null);
  const username = String(body?.username ?? "").slice(0, 120);
  const password = String(body?.password ?? "").slice(0, 200);

  if (!adminLoginConfigured()) {
    return NextResponse.json(
      { error: "Admin kirish sozlanmagan. Administrator ADMIN_LOGIN_USERNAME va ADMIN_LOGIN_PASSWORD ni qo'shishi kerak." },
      { status: 503 },
    );
  }

  if (!verifyAdminLogin(username, password)) {
    // Xato sababi oshkor qilinmaydi (login ham, parol ham noto'g'ri bo'lishi mumkin).
    return NextResponse.json({ error: "Login yoki parol noto'g'ri" }, { status: 401 });
  }

  const email = adminLoginEmail();
  if (!email) {
    return NextResponse.json({ error: "Admin hisobi sozlanmagan (ADMIN_LOGIN_EMAIL / ADMIN_EMAILS)" }, { status: 503 });
  }

  let user = await findUserByEmail(email);
  if (!user) {
    user = await createUser({ email, name: "Atelier Admin", provider: "credentials", role: "admin" });
  }
  const role = await ensureUserRole(user.id, email);
  if (role !== "admin") {
    // ADMIN_LOGIN_EMAIL `ADMIN_EMAILS` ro'yxatida bo'lishi shart — aks holda huquq berilmaydi.
    return NextResponse.json({ error: "Bu admin hisobi ADMIN_EMAILS ro'yxatiga kiritilmagan" }, { status: 403 });
  }

  const token = await issueSession(user.id);
  const response = NextResponse.json({ ok: true });
  setSessionCookie(response, token);
  console.info("admin_login_ok", user.id);
  return response;
}
