import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/auth-server";
import { markNotificationsRead, notificationsSeenAt, unreadNotificationCount } from "@/lib/notifications";
import { forbidden, isSameOrigin } from "@/lib/security";

export const dynamic = "force-dynamic";

/** O'qilmagan bildirishnomalar soni (yangi buyurtmalar). */
export async function GET() {
  if (!(await currentAdmin())) {
    return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  }
  const [count, seenAt] = await Promise.all([unreadNotificationCount(), notificationsSeenAt()]);
  return NextResponse.json({ count, seenAt }, { headers: { "Cache-Control": "no-store" } });
}

/** Hammasini o'qilgan deb belgilash — raqam nolga tushadi. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return forbidden();
  if (!(await currentAdmin())) {
    return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  }
  const seenAt = await markNotificationsRead();
  return NextResponse.json({ ok: true, count: 0, seenAt }, { headers: { "Cache-Control": "no-store" } });
}
