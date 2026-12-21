"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { oauthErrorMessage } from "@/lib/auth-errors";
import { useSiteSettings } from "@/lib/settings-context";

type Mode = "login" | "register";

export default function AuthScreen({ mode, next }: { mode: Mode; next: string }) {
  const router = useRouter();
  const { settings } = useSiteSettings();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("xato");
    if (code) setError(oauthErrorMessage(code));
  }, []);

  const isRegister = mode === "register";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (isRegister && password !== confirm) {
      setError("Parollar bir xil emas");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(isRegister ? "/api/auth/account/register" : "/api/auth/account/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isRegister ? { name, email, phone, password } : { email, password }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Amal bajarilmadi");
      router.replace(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Amal bajarilmadi");
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F6F2E9] px-4 py-10 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-5xl rounded-lg overflow-hidden bg-surface-container-lowest shadow-[0_24px_80px_rgba(46,42,32,0.14)] grid lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative hidden lg:flex flex-col justify-between min-h-[620px] bg-[#2E3327] p-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={`${settings.shopName} atirlari`}
            className="absolute inset-0 w-full h-full object-cover opacity-70"
            src="/images/login-atelier.jpg"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#20241B]/95 via-[#20241B]/40 to-[#20241B]/50" />
          <div className="relative z-10">
            <p className="font-label-caps text-label-caps tracking-[0.28em] text-[#E8CE9B] uppercase">{settings.shopName}</p>
            <p className="font-label-sm text-label-sm tracking-[0.24em] text-[#D8B878]/90 uppercase">{settings.tagline}</p>
          </div>
          <div className="relative z-10 space-y-3">
            <span className="inline-flex items-center gap-2 font-label-caps text-label-caps uppercase tracking-[0.22em] text-[#E8CE9B]">
              <span className="w-8 h-px bg-[#E8CE9B]/70" />
              Shaxsiy kabinet
            </span>
            <p className="font-headline-md text-headline-md text-[#FAF5EA] leading-snug max-w-xs">
              Buyurtmalaringiz, manzilingiz va sevimli iforlaringiz — bir joyda.
            </p>
            <p className="font-body-sm text-body-sm text-[#EFE6D4]/75 max-w-xs">
              Ma&apos;lumotlaringiz xavfsiz saqlanadi. Google hisobi bilan bir bosishda kiring.
            </p>
          </div>
        </div>

        <div className="p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
          <div className="lg:hidden flex justify-center mb-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={settings.shopName} className="h-12 w-auto" src={settings.logoUrl} />
          </div>
          <span className="font-label-caps text-label-caps uppercase tracking-[0.24em] text-[#B08A4A]">
            {isRegister ? "Yangi hisob" : "Xush kelibsiz"}
          </span>
          <h1 className="mt-3 font-headline-lg text-headline-lg text-on-surface tracking-tight">
            {isRegister ? "Ro'yxatdan o'tish" : "Hisobingizga kiring"}
          </h1>
          <p className="mt-2 font-body-sm text-body-sm text-on-surface-variant">
            {isRegister
              ? "Hisob yarating — buyurtmalar tarixi va manzil saqlanadi."
              : "Email va parol yoki Google hisobi bilan davom eting."}
          </p>

          <a
            href={`/api/auth/google/start?next=${encodeURIComponent(next)}`}
            className="mt-7 flex items-center justify-center gap-3 w-full border border-outline-variant/70 rounded py-3 font-label-md text-label-md text-on-surface hover:bg-surface-container transition-colors"
          >
            <svg aria-hidden="true" viewBox="0 0 48 48" className="w-5 h-5">
              <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.3 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" />
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.3 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
            </svg>
            Google bilan davom etish
          </a>

          <div className="my-6 flex items-center gap-3 text-outline">
            <span className="h-px flex-1 bg-outline-variant/40" />
            <span className="font-label-sm text-label-sm uppercase tracking-wider">yoki</span>
            <span className="h-px flex-1 bg-outline-variant/40" />
          </div>

          <form onSubmit={submit} className="space-y-4" noValidate>
            {isRegister ? (
              <label className="block">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Ism-familiya *</span>
                <input
                  autoComplete="name"
                  className="mt-1.5 w-full bg-surface-container-low px-3 py-2.5 rounded font-body-md focus:outline-none focus:ring-1 focus:ring-[#B08A4A]"
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jamshid Mahmudov"
                  required
                  value={name}
                />
              </label>
            ) : null}

            <label className="block">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Email *</span>
              <input
                autoComplete="email"
                className="mt-1.5 w-full bg-surface-container-low px-3 py-2.5 rounded font-body-md focus:outline-none focus:ring-1 focus:ring-[#B08A4A]"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="siz@email.com"
                required
                type="email"
                value={email}
              />
            </label>

            {isRegister ? (
              <label className="block">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Telefon (ixtiyoriy)</span>
                <input
                  autoComplete="tel"
                  className="mt-1.5 w-full bg-surface-container-low px-3 py-2.5 rounded font-body-md focus:outline-none focus:ring-1 focus:ring-[#B08A4A]"
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  type="tel"
                  value={phone}
                />
              </label>
            ) : null}

            <label className="block">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Parol *</span>
              <div className="mt-1.5 flex items-center bg-surface-container-low rounded">
                <input
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  className="w-full bg-transparent px-3 py-2.5 font-body-md focus:outline-none"
                  minLength={8}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Kamida 8 belgi"
                  required
                  type={show ? "text" : "password"}
                  value={password}
                />
                <button
                  aria-label={show ? "Parolni yashirish" : "Parolni ko'rsatish"}
                  className="px-3 text-outline hover:text-on-surface"
                  onClick={() => setShow((v) => !v)}
                  type="button"
                >
                  <span className="material-symbols-outlined text-[20px]">{show ? "visibility_off" : "visibility"}</span>
                </button>
              </div>
            </label>

            {isRegister ? (
              <label className="block">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Parolni takrorlang *</span>
                <input
                  autoComplete="new-password"
                  className="mt-1.5 w-full bg-surface-container-low px-3 py-2.5 rounded font-body-md focus:outline-none focus:ring-1 focus:ring-[#B08A4A]"
                  minLength={8}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="••••••••"
                  required
                  type={show ? "text" : "password"}
                  value={confirm}
                />
              </label>
            ) : null}

            {error ? (
              <p className="font-body-sm text-body-sm text-error bg-error-container/40 rounded px-3 py-2" role="alert">
                {error}
              </p>
            ) : null}

            <button
              className="w-full bg-[#3C4232] text-[#F8F3E7] rounded py-3.5 font-label-md text-label-md tracking-[0.14em] uppercase hover:bg-[#2E3327] transition-colors disabled:opacity-60"
              disabled={busy}
              type="submit"
            >
              {busy ? "Bajarilmoqda…" : isRegister ? "Hisob yaratish" : "Kirish"}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-outline-variant/30 flex flex-wrap items-center justify-between gap-3">
            <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary" href="/">
              ← Do&apos;konga qaytish
            </Link>
            <Link
              className="font-label-md text-label-md text-[#B08A4A] hover:text-primary"
              href={`${isRegister ? "/kirish" : "/royxatdan-otish"}?next=${encodeURIComponent(next)}`}
            >
              {isRegister ? "Hisobim bor — kirish" : "Hisobim yo'q — ro'yxatdan o'tish"}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
