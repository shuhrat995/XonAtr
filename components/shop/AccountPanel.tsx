"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { priceUzs, shortDate } from "@/lib/format";

type AccountUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  provider: string;
  avatar: string | null;
  hasPassword: boolean;
};

type AccountOrder = {
  id: string;
  code: string;
  createdAt: string;
  status: string;
  total: number;
  city: string;
  address: string;
  items: { name: string; ml: number; qty: number; price: number; image?: string }[];
};

const STATUS_LABEL: Record<string, string> = {
  yangi: "Yangi",
  tasdiqlangan: "Tasdiqlangan",
  yetkazilmoqda: "Yetkazilmoqda",
  yakunlangan: "Yakunlangan",
  bekor: "Bekor qilingan",
};

export default function AccountPanel() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AccountUser | null>(null);
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/account/me", { cache: "no-store" });
      const data = (await res.json()) as { user: AccountUser | null };
      setUser(data.user);
      if (data.user) {
        const orderRes = await fetch("/api/auth/account/orders", { cache: "no-store" });
        if (orderRes.ok) {
          const payload = (await orderRes.json()) as { items: AccountOrder[] };
          setOrders(payload.items ?? []);
        }
      } else {
        setOrders([]);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 30_000);
    return () => clearInterval(timer);
  }, [load]);

  async function logout() {
    await fetch("/api/auth/account/logout", { method: "POST" });
    setUser(null);
    setOrders([]);
    window.location.reload();
  }

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    setPasswordMessage("");
    if (newPassword !== confirmPassword) {
      setPasswordMessage("Yangi parollar bir xil emas");
      return;
    }
    setPasswordBusy(true);
    try {
      const res = await fetch("/api/auth/account/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current: currentPassword, next: newPassword }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Parol o'zgartirilmadi");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setUser((prev) => (prev ? { ...prev, hasPassword: true } : prev));
      setPasswordMessage("Parol yangilandi. Boshqa qurilmalardagi sessiyalar yopildi.");
    } catch (err) {
      setPasswordMessage(err instanceof Error ? err.message : "Parol o'zgartirilmadi");
    } finally {
      setPasswordBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="bg-surface-container-lowest rounded-lg p-space-lg shadow-sm animate-pulse">
        <div className="h-4 w-40 bg-surface-container rounded" />
        <div className="mt-3 h-3 w-64 bg-surface-container rounded" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-surface-container-lowest rounded-lg p-space-lg shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div>
          <span className="font-label-caps text-label-caps uppercase tracking-widest text-tertiary">Hisob</span>
          <h2 className="font-headline-sm text-headline-sm text-on-surface">Hisobingizga kiring</h2>
          <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant max-w-xl">
            Buyurtmalar tarixi, saqlangan manzil va tezkor buyurtma uchun shaxsiy kabinet yarating.
            Google hisobi bilan bir bosishda kirish ham mumkin.
          </p>
        </div>
        <div className="flex flex-col gap-2 shrink-0 w-full sm:w-auto">
          <a
            className="flex items-center justify-center gap-2 px-space-md py-2.5 border border-outline-variant/70 text-on-surface rounded font-label-md text-label-md hover:bg-surface-container transition-colors"
            href="/api/auth/google/start?next=%2Fprofil"
          >
            <svg aria-hidden="true" viewBox="0 0 48 48" className="w-4 h-4">
              <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.3 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" />
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.3 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
            </svg>
            Google bilan kirish
          </a>
          <div className="flex flex-wrap gap-2">
            <Link className="flex-1 text-center px-space-md py-2.5 bg-primary text-on-primary rounded font-label-md text-label-md" href="/kirish?next=/profil">
              Email bilan kirish
            </Link>
            <Link
              className="flex-1 text-center px-space-md py-2.5 border border-outline-variant/70 text-on-surface rounded font-label-md text-label-md hover:bg-surface-container"
              href="/royxatdan-otish?next=/profil"
            >
              Ro&apos;yxatdan o&apos;tish
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-container-lowest rounded-lg shadow-sm overflow-hidden">
      <div className="p-space-lg flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm border-b border-outline-variant/30">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center overflow-hidden shrink-0">
            {user.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt={user.name} className="w-full h-full object-cover" src={user.avatar} />
            ) : (
              <span className="material-symbols-outlined">person</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-title-editorial text-title-editorial text-on-surface truncate">{user.name || "Xaridor"}</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant truncate">{user.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {user.provider === "google" ? (
            <span className="font-label-sm text-label-sm bg-surface-container px-2 py-1 rounded text-on-surface-variant">Google hisobi</span>
          ) : null}
          <button
            className="font-label-sm text-label-sm px-3 py-1.5 rounded border border-outline-variant/60 hover:bg-surface-container transition-colors"
            onClick={logout}
            type="button"
          >
            Chiqish
          </button>
        </div>
      </div>

      <div className="p-space-lg">
        <div className="flex items-center justify-between mb-space-sm">
          <h2 className="font-title-editorial text-title-editorial text-on-surface">Mening buyurtmalarim</h2>
          <span className="font-label-sm text-label-sm text-outline">{orders.length} ta</span>
        </div>
        {orders.length === 0 ? (
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Hali buyurtma yo&apos;q. <Link className="text-primary underline" href="/#katalog-section">Katalogdan tanlang</Link>.
          </p>
        ) : (
          <div className="space-y-2">
            {orders.map((order) => (
              <details key={order.id} className="bg-surface-container-low rounded">
                <summary className="flex flex-wrap items-center justify-between gap-2 px-space-md py-2.5 cursor-pointer">
                  <span className="font-label-md text-label-md text-on-surface">{order.code}</span>
                  <span className="font-label-sm text-label-sm text-outline">{shortDate(order.createdAt)}</span>
                  <span className="font-label-sm text-label-sm bg-surface-container px-2 py-0.5 rounded">
                    {STATUS_LABEL[order.status] ?? order.status}
                  </span>
                  <span className="font-label-md text-label-md text-on-surface">{priceUzs(order.total)}</span>
                </summary>
                <div className="px-space-md pb-space-md space-y-1.5">
                  {order.items.map((item) => (
                    <div key={`${item.name}-${item.ml}`} className="flex justify-between gap-2 font-body-sm text-body-sm text-on-surface-variant">
                      <span>
                        {item.name} · {item.ml} ml × {item.qty}
                      </span>
                      <span>{priceUzs(item.price * item.qty)}</span>
                    </div>
                  ))}
                  <p className="font-label-sm text-label-sm text-outline pt-1">
                    {order.city}, {order.address}
                  </p>
                </div>
              </details>
            ))}
          </div>
        )}
      </div>

      <div className="p-space-lg border-t border-outline-variant/30">
        <h2 className="font-title-editorial text-title-editorial text-on-surface">
          {user.hasPassword ? "Parolni o'zgartirish" : "Parol o'rnatish"}
        </h2>
        <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant">
          {user.hasPassword
            ? "Parolni yangilaganingizda boshqa qurilmalardagi sessiyalar yopiladi."
            : "Google hisobingizga qo'shimcha parol o'rnatib, email bilan ham kirishingiz mumkin."}
        </p>
        <form className="mt-space-sm grid gap-2 sm:grid-cols-2" onSubmit={changePassword}>
          {user.hasPassword ? (
            <label className="block sm:col-span-2">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Joriy parol</span>
              <input
                autoComplete="current-password"
                className="mt-1.5 w-full bg-surface-container-low px-3 py-2.5 rounded font-body-md focus:outline-none focus:ring-1 focus:ring-[#B08A4A]"
                onChange={(event) => setCurrentPassword(event.target.value)}
                required
                type="password"
                value={currentPassword}
              />
            </label>
          ) : null}
          <label className="block">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Yangi parol</span>
            <input
              autoComplete="new-password"
              className="mt-1.5 w-full bg-surface-container-low px-3 py-2.5 rounded font-body-md focus:outline-none focus:ring-1 focus:ring-[#B08A4A]"
              minLength={8}
              onChange={(event) => setNewPassword(event.target.value)}
              required
              type="password"
              value={newPassword}
            />
          </label>
          <label className="block">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Parolni takrorlang</span>
            <input
              autoComplete="new-password"
              className="mt-1.5 w-full bg-surface-container-low px-3 py-2.5 rounded font-body-md focus:outline-none focus:ring-1 focus:ring-[#B08A4A]"
              minLength={8}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              type="password"
              value={confirmPassword}
            />
          </label>
          {passwordMessage ? (
            <p className="sm:col-span-2 font-body-sm text-body-sm text-on-surface-variant" role="status">
              {passwordMessage}
            </p>
          ) : null}
          <div className="sm:col-span-2">
            <button
              className="px-space-md py-2.5 bg-[#3C4232] text-[#F8F3E7] rounded font-label-md text-label-md tracking-[0.1em] uppercase hover:bg-[#2E3327] transition-colors disabled:opacity-60"
              disabled={passwordBusy}
              type="submit"
            >
              {passwordBusy ? "Saqlanmoqda…" : "Parolni saqlash"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
