import { NextResponse } from "next/server";

/**
 * DEMO_MODE=true bo'lganda admin panel faqat o'qish (read-only) rejimida ishlaydi.
 */
export function isDemoMode(): boolean {
  const value = (process.env.DEMO_MODE ?? "").trim().toLowerCase();
  return value === "true" || value === "1" || value === "yes";
}

export function demoForbidden(
  message = "Demo rejimida (DEMO_MODE=true) ma'lumotlarni o'zgartirish o'chirilgan.",
) {
  return NextResponse.json({ error: message, demo: true }, { status: 403 });
}
