import { NextResponse } from "next/server";
import {
  createUser,
  findUserByEmail,
  hashPassword,
  isValidEmail,
  issueSession,
  normalizeEmail,
  normalizePhone,
  passwordError,
  phoneInUse,
  publicUser,
  setSessionCookie,
} from "@/lib/account";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { forbidden, isSameOrigin, tooMany } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return forbidden();
  const limit = await rateLimit(`register:${clientIp(request)}`, 6, 3600);
  if (!limit.ok) return tooMany(limit.retryAfter, "Bir soatda faqat 6 ta hisob yaratish mumkin.");

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Ma'lumot yuborilmadi" }, { status: 400 });

  const name = String(body.name ?? "").trim().slice(0, 120);
  const email = normalizeEmail(String(body.email ?? ""));
  const phoneRaw = String(body.phone ?? "").trim();
  const password = String(body.password ?? "");

  if (name.length < 2) return NextResponse.json({ error: "Ismingizni kiriting" }, { status: 400 });
  if (!isValidEmail(email)) return NextResponse.json({ error: "Email manzili noto'g'ri" }, { status: 400 });
  const phone = normalizePhone(phoneRaw);
  if (phoneRaw && !phone) {
    return NextResponse.json({ error: "Telefon raqami noto'g'ri" }, { status: 400 });
  }
  const problem = passwordError(password);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  try {
    if (await findUserByEmail(email)) {
      return NextResponse.json({ error: "Bu email bilan hisob mavjud. Kirish bo'limidan foydalaning." }, { status: 409 });
    }
    if (phone && (await phoneInUse(phone))) {
      return NextResponse.json(
        { error: "Bu telefon raqami boshqa hisobga bog'langan. Boshqa raqam kiriting yoki hisobga kiring." },
        { status: 409 },
      );
    }
    const passwordHash = await hashPassword(password);
    // Ro'yxatdan o'tishda email tasdiqlanmagan — admin huquqi berilmaydi.
    const user = await createUser({
      email,
      name,
      phone: phone || null,
      passwordHash,
      provider: "credentials",
      role: "customer",
    });
    const token = await issueSession(user.id);
    const response = NextResponse.json(
      { user: publicUser(user) },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
    setSessionCookie(response, token);
    return response;
  } catch (err) {
    if ((err as { code?: string })?.code === "23505") {
      return NextResponse.json({ error: "Bu email yoki telefon raqami allaqachon band." }, { status: 409 });
    }
    console.error("register_failed", err);
    return NextResponse.json({ error: "Hisob yaratilmadi. Keyinroq qayta urinib ko'ring." }, { status: 500 });
  }
}
