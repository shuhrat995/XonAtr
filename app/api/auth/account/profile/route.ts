import { NextResponse } from "next/server";
import { getSessionUser, normalizePhone, phoneInUse, updateUserProfile } from "@/lib/account";
import { forbidden, isSameOrigin } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) return forbidden();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const name = body?.name === undefined ? undefined : String(body.name).trim().slice(0, 120);
  const rawPhone = body?.phone === undefined ? undefined : String(body.phone).trim();

  if (name !== undefined && name.length < 2) {
    return NextResponse.json({ error: "Ism kamida 2 belgi bo'lishi kerak" }, { status: 400 });
  }

  let phone: string | null | undefined;
  if (rawPhone !== undefined) {
    if (rawPhone === "") {
      phone = null;
    } else {
      const normalized = normalizePhone(rawPhone);
      if (!normalized) return NextResponse.json({ error: "Telefon raqami noto'g'ri" }, { status: 400 });
      if (await phoneInUse(normalized, user.id)) {
        return NextResponse.json(
          { error: "Bu telefon raqami boshqa hisobga bog'langan — buyurtmalar tarixi himoyalangan." },
          { status: 409 },
        );
      }
      phone = normalized;
    }
  }

  await updateUserProfile(user.id, { name, phone });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
