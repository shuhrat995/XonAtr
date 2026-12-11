import { db } from "@/lib/db";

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
