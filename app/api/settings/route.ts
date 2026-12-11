import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/auth-server";
import { forbidden, isSameOrigin } from "@/lib/security";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await store.settings(), { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  if (!isSameOrigin(request)) return forbidden();
  if (!(await currentAdmin())) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Ma'lumot yuborilmadi" }, { status: 400 });

  const clean = (value: unknown, max = 160) => String(value ?? "").trim().slice(0, max);
  const next = {
    phone: clean(body.phone, 40),
    email: clean(body.email, 80),
    address: clean(body.address, 200),
    hours: clean(body.hours, 80),
    telegram: clean(body.telegram, 60),
    instagram: clean(body.instagram, 60),
  };

  const phoneDigits = next.phone.replace(/\D/g, "");
  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    return NextResponse.json({ error: "Telefon raqami noto'g'ri" }, { status: 400 });
  }
  if (!next.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) {
    return NextResponse.json({ error: "Email manzili noto'g'ri" }, { status: 400 });
  }
  if (!next.address) return NextResponse.json({ error: "Manzil kiritilishi shart" }, { status: 400 });

  await store.saveSettings(next);
  return NextResponse.json(next);
}
