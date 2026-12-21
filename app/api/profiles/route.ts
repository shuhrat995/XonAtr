import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/account";
import { currentAdmin } from "@/lib/auth-server";
import { phoneKey, profileStats, upsertProfile } from "@/lib/profiles";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { publishRealtime } from "@/lib/realtime";
import { forbidden, isSameOrigin, tooMany } from "@/lib/security";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await currentAdmin())) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });

  const stats = profileStats(await store.orders());
  const items = (await store.profiles())
    .map((profile) => {
      const stat = stats.get(profile.id);
      return {
        ...profile,
        orders: stat?.orders ?? profile.orders ?? 0,
        totalSpent: stat?.totalSpent ?? profile.totalSpent ?? 0,
      };
    })
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return NextResponse.json({ items, total: items.length }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return forbidden();
  // Ochiq yozuv yopildi: mijoz bazasiga faqat tizimga kirgan foydalanuvchi yozadi.
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });

  const limit = await rateLimit(`profile:${clientIp(request)}`, 20, 600);
  if (!limit.ok) return tooMany(limit.retryAfter);

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Ma'lumot yuborilmadi" }, { status: 400 });
  }

  const phone = String(body.phone ?? "").trim();
  const digits = phoneKey(phone);
  if (digits.length < 9 || digits.length > 15) {
    return NextResponse.json({ error: "Telefon raqami noto'g'ri" }, { status: 400 });
  }
  if (String(body.street ?? "").trim().length < 5) {
    return NextResponse.json({ error: "Aniq manzil yozilishi shart" }, { status: 400 });
  }
  // Boshqa hisobning telefon profilini o'zgartirishga yo'l qo'yilmaydi.
  if (digits !== phoneKey(user.phone ?? "")) {
    const taken = (await store.profiles()).some((profile) => profile.id === digits);
    if (taken) {
      return NextResponse.json(
        { error: "Bu telefon raqami boshqa mijoz profiliga bog'langan" },
        { status: 409 },
      );
    }
  }

  const profile = await upsertProfile({
    name: body.name === undefined ? "" : String(body.name),
    phone,
    region: body.region === undefined ? "" : String(body.region),
    district: body.district === undefined ? "" : String(body.district),
    street: body.street === undefined ? "" : String(body.street),
    note: body.note === undefined ? "" : String(body.note),
    source: body.source === undefined ? "" : String(body.source),
  });

  if (!profile) return NextResponse.json({ error: "Profil saqlanmadi" }, { status: 400 });
  await publishRealtime("atelier_profiles");
  // Mijozning umumiy xarid statistikasi ochiq javobda qaytarilmaydi.
  return NextResponse.json({ ok: true }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
