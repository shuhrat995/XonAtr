type Bucket = { count: number; resetAt: number };

const memory = new Map<string, Bucket>();

declare global {
  var __xonatirRateMemory: Map<string, Bucket> | undefined;
}

function fallback(key: string, limit: number, windowSeconds: number) {
  const store = (globalThis.__xonatirRateMemory ??= memory);
  const now = Date.now();
  const bucket = store.get(key);
  if (!bucket || bucket.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return { ok: true, remaining: limit - 1, retryAfter: windowSeconds };
  }
  bucket.count += 1;
  const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
  return { ok: bucket.count <= limit, remaining: Math.max(0, limit - bucket.count), retryAfter };
}

/**
 * Postgres asosidagi sodda rate limit. Har bir instansiya emas, butun baza bo'ylab ishlaydi.
 * Baza javob bermasa, jarayon ichidagi zaxira hisoblagichga o'tadi.
 */
export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  try {
    const { db } = await import("@/lib/db");
    const sql = await db();
    const [row] = await sql`
      insert into rate_limits (key, count, reset_at)
      values (${key}, 1, now() + (${windowSeconds} || ' seconds')::interval)
      on conflict (key) do update set
        count = case when rate_limits.reset_at < now() then 1 else rate_limits.count + 1 end,
        reset_at = case when rate_limits.reset_at < now()
          then now() + (${windowSeconds} || ' seconds')::interval
          else rate_limits.reset_at end
      returning count, reset_at
    `;
    const retryAfter = Math.max(1, Math.ceil((new Date(row.reset_at).getTime() - Date.now()) / 1000));
    return { ok: Number(row.count) <= limit, remaining: Math.max(0, limit - Number(row.count)), retryAfter };
  } catch {
    return fallback(key, limit, windowSeconds);
  }
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}
