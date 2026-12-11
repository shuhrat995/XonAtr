"use client";

export type AuthMode = "login" | "register";

export type CredentialsInput = {
  name?: string;
  email: string;
  phone?: string;
  password: string;
};

/** Email/parol bilan kirish yoki ro'yxatdan o'tish (AuthScreen va AuthDialog uchun umumiy). */
export async function submitCredentials(
  mode: AuthMode,
  input: CredentialsInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch(mode === "register" ? "/api/auth/account/register" : "/api/auth/account/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        mode === "register"
          ? { name: input.name ?? "", email: input.email, phone: input.phone ?? "", password: input.password }
          : { email: input.email, password: input.password },
      ),
    });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) return { ok: false, error: json.error ?? "Amal bajarilmadi" };
    return { ok: true };
  } catch {
    return { ok: false, error: "Tarmoq bilan aloqa yo'q. Qaytadan urinib ko'ring." };
  }
}
