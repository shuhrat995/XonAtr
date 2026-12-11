import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const ACCOUNT_COOKIE = "xonatir_session";
export const SESSION_DAYS = 30;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 200;

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_DAYS * 24 * 60 * 60,
};

export type AccountUser = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  provider: string;
  avatar: string | null;
  role: string;
  hasPassword: boolean;
};

type UserRow = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  password_hash: string | null;
  provider: string;
  avatar: string | null;
  role: string;
};

function adminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function roleForEmail(email: string, fallback = "customer") {
  return adminEmails().includes(email.trim().toLowerCase()) ? "admin" : fallback;
}

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) && value.length <= 160;
}

export function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15 ? `+${digits}` : "";
}

/** Parol talablarini tekshiradi; xato matnini yoki null qaytaradi. */
export function passwordError(password: string): string | null {
  if (password.length < PASSWORD_MIN_LENGTH) return "Parol kamida 8 belgidan iborat bo'lishi kerak";
  if (password.length > PASSWORD_MAX_LENGTH) return `Parol ${PASSWORD_MAX_LENGTH} belgidan oshmasligi kerak`;
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Parolda kamida bitta harf va bitta raqam bo'lishi kerak";
  }
  return null;
}

/**
 * Hisob topilmaganda ham scrypt bajariladi — javob vaqti bo'yicha email mavjudligini
 * aniqlashga yo'l qo'ymaslik uchun.
 */
export async function burnPasswordTime(password: string) {
  const salt = crypto.randomBytes(16);
  try {
    await new Promise<void>((resolve, reject) => {
      crypto.scrypt(
        password.slice(0, PASSWORD_MAX_LENGTH),
        salt,
        64,
        { N: 16384, r: 8, p: 1 },
        (err) => (err ? reject(err) : resolve()),
      );
    });
  } catch {
    /* faqat vaqt tenglashtirish uchun */
  }
}

/** Shu telefon raqami boshqa hisobga bog'langanmi. */
export async function phoneInUse(phone: string, excludeUserId?: string) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return false;
  const sql = await db();
  const rows = excludeUserId
    ? await sql`select 1 from users where regexp_replace(coalesce(phone, ''), '\\D', '', 'g') = ${digits} and id <> ${excludeUserId} limit 1`
    : await sql`select 1 from users where regexp_replace(coalesce(phone, ''), '\\D', '', 'g') = ${digits} limit 1`;
  return rows.length > 0;
}

export async function hashPassword(password: string) {
  const salt = crypto.randomBytes(16);
  const N = 16384;
  const r = 8;
  const p = 1;
  const derived = (await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, 64, { N, r, p }, (err, key) => (err ? reject(err) : resolve(key)));
  })) as Buffer;
  return `scrypt$${N}$${r}$${p}$${salt.toString("base64")}$${derived.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string | null) {
  if (!stored) return false;
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, n, r, p, saltB64, hashB64] = parts;
  const salt = Buffer.from(saltB64, "base64");
  const expected = Buffer.from(hashB64, "base64");
  try {
    const derived = (await new Promise<Buffer>((resolve, reject) => {
      crypto.scrypt(
        password,
        salt,
        expected.length,
        { N: Number(n), r: Number(r), p: Number(p) },
        (err, key) => (err ? reject(err) : resolve(key)),
      );
    })) as Buffer;
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const sql = await db();
  const [row] = await sql`select * from users where lower(email) = ${normalizeEmail(email)} limit 1`;
  return (row as UserRow | undefined) ?? null;
}

export async function findUserById(id: string): Promise<UserRow | null> {
  const sql = await db();
  const [row] = await sql`select * from users where id = ${id} limit 1`;
  return (row as UserRow | undefined) ?? null;
}

export async function createUser(input: {
  email: string;
  name: string;
  phone?: string | null;
  passwordHash?: string | null;
  provider: string;
  avatar?: string | null;
  /** Admin huquqi faqat tasdiqlangan email (Google) uchun beriladi. */
  role?: string;
}) {
  const sql = await db();
  const email = normalizeEmail(input.email);
  const [row] = await sql`
    insert into users (email, name, phone, password_hash, provider, avatar, role, last_login_at)
    values (${email}, ${input.name.slice(0, 120)}, ${input.phone ?? null}, ${input.passwordHash ?? null},
      ${input.provider}, ${input.avatar ?? null}, ${input.role ?? "customer"}, now())
    returning *
  `;
  return row as UserRow;
}

export async function touchUser(id: string, patch: { name?: string; avatar?: string | null }) {
  const sql = await db();
  if (patch.name) {
    await sql`update users set last_login_at = now(), name = ${patch.name.slice(0, 120)},
      avatar = coalesce(${patch.avatar ?? null}, avatar) where id = ${id}`;
  } else {
    await sql`update users set last_login_at = now(),
      avatar = coalesce(${patch.avatar ?? null}, avatar) where id = ${id}`;
  }
}

export async function ensureUserRole(id: string, email: string) {
  const role = roleForEmail(email);
  const sql = await db();
  await sql`update users set role = ${role} where id = ${id} and role <> ${role}`;
  return role;
}

export async function updateUserProfile(id: string, input: { name?: string; phone?: string | null }) {
  const sql = await db();
  const name = input.name ?? null;
  if (input.phone === undefined) {
    await sql`update users set name = coalesce(${name}, name) where id = ${id}`;
    return;
  }
  await sql`update users set name = coalesce(${name}, name), phone = ${input.phone} where id = ${id}`;
}

export async function setPasswordHash(id: string, hash: string) {
  const sql = await db();
  await sql`update users set password_hash = ${hash} where id = ${id}`;
}

export async function clearUserSessions(userId: string) {
  const sql = await db();
  await sql`delete from sessions where user_id = ${userId}`;
}

export function publicUser(row: UserRow): AccountUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    phone: row.phone,
    provider: row.provider,
    avatar: row.avatar,
    role: row.role,
    hasPassword: Boolean(row.password_hash),
  };
}

/** Bazada yangi sessiya yaratadi va cookie'ga qo'yiladigan tokenni qaytaradi. */
export async function issueSession(userId: string) {
  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  const sql = await db();

  await sql`delete from sessions where expires_at < now()`;
  await sql`insert into sessions (token_hash, user_id, expires_at) values (${tokenHash}, ${userId}, ${expiresAt.toISOString()})`;
  return token;
}

export function setSessionCookie(response: NextResponse, token: string) {
  response.cookies.set(ACCOUNT_COOKIE, token, SESSION_COOKIE_OPTIONS);
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(ACCOUNT_COOKIE, "", { ...SESSION_COOKIE_OPTIONS, maxAge: 0 });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(ACCOUNT_COOKIE)?.value;
  if (!token) return;
  try {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const sql = await db();
    await sql`delete from sessions where token_hash = ${tokenHash}`;
  } catch {
    /* sessiya bazasi mavjud bo'lmasa ham chiqish davom etadi */
  }
}

export async function getSessionUser(): Promise<AccountUser | null> {
  const jar = await cookies();
  const token = jar.get(ACCOUNT_COOKIE)?.value;
  if (!token) return null;
  try {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const sql = await db();
    const [row] = await sql`
      select u.* from sessions s
      join users u on u.id = s.user_id
      where s.token_hash = ${tokenHash} and s.expires_at > now()
      limit 1
    `;
    return row ? publicUser(row as UserRow) : null;
  } catch {
    return null;
  }
}
