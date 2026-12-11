import { NextResponse } from "next/server";
import {
  PASSWORD_MAX_LENGTH,
  burnPasswordTime,
  findUserByEmail,
  isValidEmail,
  issueSession,
  normalizeEmail,
  publicUser,
  setSessionCookie,
  touchUser,
  verifyPassword,
} from "@/lib/account";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { forbidden, isSameOrigin, tooMany } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return forbidden();

  const body = await request.json().catch(() => null);
  const email = normalizeEmail(String(body?.email ?? ""));
  const password = String(body?.password ?? "");

  const ipLimit = await rateLimit(`login-ip:${clientIp(request)}`, 12, 600);
  if (!ipLimit.ok) return tooMany(ipLimit.retryAfter);
  if (email) {
    const emailLimit = await rateLimit(`login-email:${email}`, 8, 600);
    if (!emailLimit.ok) return tooMany(emailLimit.retryAfter);
  }

  if (!isValidEmail(email) || !password || password.length > PASSWORD_MAX_LENGTH) {
    await burnPasswordTime(password);
    return NextResponse.json({ error: "Email yoki parol noto'g'ri" }, { status: 401 });
  }

  try {
    const user = await findUserByEmail(email);
    if (!user) {
      // Hisob yo'qligini javob vaqti bo'yicha bilishning oldini olamiz.
      await burnPasswordTime(password);
      return NextResponse.json({ error: "Email yoki parol noto'g'ri" }, { status: 401 });
    }
    if (!user.password_hash) {
      return NextResponse.json({ error: "Bu hisob Google orqali yaratilgan. Google bilan davom eting." }, { status: 409 });
    }
    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) return NextResponse.json({ error: "Email yoki parol noto'g'ri" }, { status: 401 });

    await touchUser(user.id, {});
    const token = await issueSession(user.id);
    const response = NextResponse.json({ user: publicUser(user) }, { headers: { "Cache-Control": "no-store" } });
    setSessionCookie(response, token);
    return response;
  } catch (err) {
    console.error("login_failed", err);
    return NextResponse.json({ error: "Kirish amalga oshmadi. Keyinroq urinib ko'ring." }, { status: 500 });
  }
}
