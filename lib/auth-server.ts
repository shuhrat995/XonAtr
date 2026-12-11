import { getSessionUser } from "@/lib/account";

/**
 * Admin huquqi faqat sayt hisobi orqali beriladi: `xonatir_session` cookie'sidagi
 * foydalanuvchi `role = admin` bo'lishi kerak (rol `ADMIN_EMAILS` asosida beriladi).
 * Alohida admin paroli yoki ikkinchi cookie yo'q.
 */
export async function currentAdmin() {
  const user = await getSessionUser();
  if (user?.role === "admin") return { u: user.email, exp: Date.now() + 60_000 };
  return null;
}

export async function currentAccount() {
  return getSessionUser();
}
