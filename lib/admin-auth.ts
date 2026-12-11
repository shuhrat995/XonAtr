import crypto from "node:crypto";
import { normalizeEmail } from "@/lib/account";

function hashValue(value: string) {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

function safeEqual(left: string, right: string) {
  return crypto.timingSafeEqual(hashValue(left), hashValue(right));
}

/** Alohida admin logini sozlanganmi (qiymatlar faqat muhitda, kodda emas). */
export function adminLoginConfigured() {
  return Boolean((process.env.ADMIN_LOGIN_USERNAME ?? "").trim() && (process.env.ADMIN_LOGIN_PASSWORD ?? ""));
}

/**
 * Admin login/parolini tekshiradi. Ikkala maydon ham to'g'ri bo'lishi shart,
 * taqqoslash `timingSafeEqual` bilan (javob vaqti bo'yicha ma'lumot sizmaydi).
 */
export function verifyAdminLogin(username: string, password: string) {
  const expectedUser = (process.env.ADMIN_LOGIN_USERNAME ?? "").trim();
  const expectedPassword = process.env.ADMIN_LOGIN_PASSWORD ?? "";
  if (!expectedUser || !expectedPassword) return false;
  if (!username.trim() || !password) return false;
  const userOk = safeEqual(username.trim(), expectedUser);
  const passwordOk = safeEqual(password, expectedPassword);
  return userOk && passwordOk;
}

/** Admin logini qaysi hisobga (sessiyaga) bog'lanadi. */
export function adminLoginEmail() {
  const direct = process.env.ADMIN_LOGIN_EMAIL;
  if (direct?.trim()) return normalizeEmail(direct);
  return normalizeEmail((process.env.ADMIN_EMAILS ?? "").split(",")[0] ?? "");
}
