import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await currentAdmin();
  return NextResponse.json(
    { authenticated: Boolean(admin), user: admin?.u ?? null },
    { headers: { "Cache-Control": "no-store, private" } },
  );
}
