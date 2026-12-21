import { db } from "@/lib/db";
import { priceUzs } from "@/lib/format";
import type { Order, SiteSettings } from "@/lib/types";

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

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function telegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_ADMIN_CHAT_ID?.trim());
}

/**
 * Ixtiyoriy Telegram bildirishnoma hook'i.
 * - `TELEGRAM_BOT_TOKEN` va `TELEGRAM_ADMIN_CHAT_ID` `.env` da bo'lsa — yangi buyurtma adminga yuboriladi.
 * - Kalitlar bo'sh bo'lsa — hech qanday xatosiz jim o'tkazib yuboriladi (admin panel odatdagidek ishlaydi).
 */
export async function notifyNewOrderTelegram(
  order: Order,
  settings?: Pick<SiteSettings, "storeName">,
): Promise<{ sent: boolean; reason?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  if (!token || !chatId) {
    return { sent: false, reason: "unconfigured" };
  }

  const storeTitle = settings?.storeName?.trim() || "Do'kon";
  const lines = order.items.map(
    (item) => `• ${escapeHtml(item.name)} (${item.ml} ml) × ${item.qty} — ${escapeHtml(priceUzs(item.price * item.qty))}`,
  );

  const message = [
    `<b>Yangi buyurtma — ${escapeHtml(storeTitle)}</b>`,
    `Kod: <code>${escapeHtml(order.code)}</code>`,
    "",
    `Mijoz: ${escapeHtml(order.customer.name)}`,
    `Telefon: ${escapeHtml(order.customer.phone)}`,
    `Hudud: ${escapeHtml(order.city)}`,
    `Manzil: ${escapeHtml(order.address)}`,
    `To'lov: ${escapeHtml(order.payment)}`,
    order.note ? `Izoh: ${escapeHtml(order.note)}` : null,
    "",
    "<b>Mahsulotlar:</b>",
    ...lines,
    "",
    `<b>Jami: ${escapeHtml(priceUzs(order.total))}</b>`,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn("telegram_notify_failed", response.status, detail.slice(0, 200));
      return { sent: false, reason: `http_${response.status}` };
    }

    return { sent: true };
  } catch (error) {
    console.warn("telegram_notify_error", error instanceof Error ? error.message : String(error));
    return { sent: false, reason: "network_error" };
  }
}
