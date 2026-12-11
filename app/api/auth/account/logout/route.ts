import { NextResponse } from "next/server";
import { clearSessionCookie, destroySession } from "@/lib/account";
import { forbidden, isSameOrigin } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return forbidden();
  await destroySession();
  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  clearSessionCookie(response);
  return response;
}
