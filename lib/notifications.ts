import { db } from "@/lib/db";
import type { Order } from "@/lib/types";

const SEEN_KEY = "notifications_seen_at";

/** Admin oxirgi marta bildirishnomalarni o'qigan vaqt (ISO). */
export async function notificationsSeenAt(): Promise<string | null> {
  const sql = await db();
  const [row] = await sql`select value->>'at' as at from admin_state where key = ${SEEN_KEY} limit 1`;
  return (row?.at as string | undefined) ?? null;
}

/** Barcha mavjud bildirishnomalarni o'qilgan deb belgilaydi. */
export async function markNotificationsRead(): Promise<string> {
  const sql = await db();
  const at = new Date().toISOString();
  await sql`insert into admin_state (key, value, updated_at) values (${SEEN_KEY}, ${sql.json({ at })}, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()`;
  return at;
}

/** Oxirgi o'qishdan keyin kelgan buyurtmalar soni (o'qilmagan bildirishnomalar). */
export async function unreadNotificationCount(): Promise<number> {
  const sql = await db();
  const [row] = await sql`
    select count(*)::int as count from orders
    where created_at > coalesce(
      (select (value->>'at')::timestamptz from admin_state where key = ${SEEN_KEY} limit 1),
      'epoch'::timestamptz
    )`;
  return Number(row?.count ?? 0);
}


function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Buyurtma haqida ixtiyoriy Telegram xabari.
 * `TELEGRAM_BOT_TOKEN` va `TELEGRAM_ADMIN_CHAT_ID` berilmagan bo'lsa jim o'tadi;
 * tarmoq xatosi ham buyurtma yaratishga ta'sir qilmaydi.
 */
export async function sendTelegramOrderNotification(order: Order): Promise<boolean> {
  const token = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
  const chatId = (process.env.TELEGRAM_ADMIN_CHAT_ID ?? "").trim();
  if (!token || !chatId) return false;

  const items = order.items
    .map((item) => `• ${escapeHtml(item.name)} — ${item.ml} ml × ${item.qty}`)
    .join("\n");
  const text = [
    `<b>Yangi buyurtma: ${escapeHtml(order.code)}</b>`,
    `Mijoz: ${escapeHtml(order.customer.name)}`,
    `Telefon: ${escapeHtml(order.customer.phone)}`,
    `Manzil: ${escapeHtml(order.city)}, ${escapeHtml(order.address)}`,
    items,
    `Jami: ${order.total} UZS`,
    order.note ? `Izoh: ${escapeHtml(order.note)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      console.error("telegram_notify_failed", res.status);
      return false;
    }
    return true;
  } catch (err) {
    console.error("telegram_notify_error", err instanceof Error ? err.message : String(err));
    return false;
  }
}

/** Yangi buyurtma haqida adminni xabardor qiladi (Telegram ixtiyoriy). */
export async function notifyNewOrder(order: Order): Promise<void> {
  await sendTelegramOrderNotification(order);
}
