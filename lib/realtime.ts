import postgres from "postgres";
import { db } from "@/lib/db";

export const REALTIME_CHANNELS = ["xonatir_orders", "xonatir_products", "xonatir_profiles"] as const;
export type RealtimeChannel = (typeof REALTIME_CHANNELS)[number];

/**
 * O'zgarish sodir bo'lganda Postgres NOTIFY yuboriladi. Xabar barcha server
 * instansiyalariga (Vercel function'lari orasida ham) yetib boradi, shuning uchun
 * admin panel real vaqtda yangilanadi — faqat brauzer polling'iga bog'liq emas.
 */
export async function publishRealtime(channel: RealtimeChannel) {
  try {
    const sql = await db();
    await sql.notify(channel, JSON.stringify({ at: Date.now() }));
  } catch {
    /* real vaqt xabari ma'lumot saqlanishiga ta'sir qilmasligi kerak */
  }
}

/** Har bir SSE ulanishi uchun alohida LISTEN ulanishi (pool'ga xalaqit bermaydi). */
export function createRealtimeListener() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL sozlanmagan");
  return postgres(url, {
    max: 1,
    idle_timeout: 0,
    connect_timeout: 15,
    prepare: false,
    onnotice: () => undefined,
  });
}
