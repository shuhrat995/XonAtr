import { NextResponse } from "next/server";
import {
  clearUserSessions,
  findUserById,
  getSessionUser,
  hashPassword,
  issueSession,
  passwordError,
  setPasswordHash,
  setSessionCookie,
  verifyPassword,
} from "@/lib/account";
import { rateLimit } from "@/lib/rate-limit";
import { forbidden, isSameOrigin, tooMany } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) return forbidden();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });

  const limit = await rateLimit(`password:${user.id}`, 10, 600);
  if (!limit.ok) return tooMany(limit.retryAfter);

  const body = await request.json().catch(() => null);
  const current = String(body?.current ?? "");
  const next = String(body?.next ?? "");

  const problem = passwordError(next);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  const row = await findUserById(user.id);
  if (!row) return NextResponse.json({ error: "Hisob topilmadi" }, { status: 401 });

  if (row.password_hash) {
    if (!current) return NextResponse.json({ error: "Joriy parolni kiriting" }, { status: 400 });
    if (!(await verifyPassword(current, row.password_hash))) {
      return NextResponse.json({ error: "Joriy parol noto'g'ri" }, { status: 401 });
    }
    if (await verifyPassword(next, row.password_hash)) {
      return NextResponse.json({ error: "Yangi parol joriy paroldan farq qilishi kerak" }, { status: 400 });
    }
  }

  await setPasswordHash(user.id, await hashPassword(next));
  // Parol o'zgargach barcha eski sessiyalar yopiladi, joriy qurilma yangi sessiya oladi.
  await clearUserSessions(user.id);
  const token = await issueSession(user.id);
  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  setSessionCookie(response, token);
  return response;
}
