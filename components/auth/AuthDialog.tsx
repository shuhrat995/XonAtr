"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { submitCredentials, type AuthMode } from "@/lib/auth-client";
import { oauthErrorMessage } from "@/lib/auth-errors";
import { useSiteSettings } from "@/lib/settings-context";

/**
 * Sahifa ochilganda avtomatik ko'rsatiladigan kirish oynasi.
 * Yopilmaydi: kirish yoki ro'yxatdan o'tish majburiy ("keyinroq" varianti yo'q).
 */
export default function AuthDialog({ onAuthenticated }: { onAuthenticated: () => void }) {
  const router = useRouter();
  const { settings } = useSiteSettings();
  const pathname = usePathname();
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const firstField = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("xato");
    if (code) setError(oauthErrorMessage(code));
    firstField.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const next = `${pathname || "/"}`;
  const googleHref = `/api/auth/google/start?next=${encodeURIComponent(next)}`;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (mode === "register" && password !== confirm) {
      setError("Parollar bir xil emas");
      return;
    }
    setBusy(true);
    const result = await submitCredentials(mode, { name, email, phone, password });
    if (!result.ok) {
      setError(result.error);
      setBusy(false);
      return;
    }
    router.refresh();
    onAuthenticated();
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6" role="presentation">
      <div aria-hidden="true" className="absolute inset-0 bg-[#20241B]/70 backdrop-blur-sm" />
      <div
        aria-labelledby="auth-dialog-title"
        aria-modal="true"
        className="relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-lg bg-[#F6F2E9] shadow-[0_24px_80px_rgba(46,42,32,0.35)] p-6 sm:p-8"
        role="dialog"
      >
        <div className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt={settings.shopName} className="h-12 w-auto mx-auto" src={settings.logoUrl} />
          <span className="mt-4 block font-label-caps text-label-caps uppercase tracking-[0.24em] text-[#B08A4A]">
            {mode === "register" ? "Yangi hisob" : "Xush kelibsiz"}
          </span>
          <h2 className="mt-2 font-headline-md text-headline-md text-on-surface" id="auth-dialog-title">
            {mode === "register" ? "Ro'yxatdan o'tish" : "Hisobingizga kiring"}
          </h2>
          <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant">
            Buyurtmalar tarixi va manzil saqlanishi uchun hisob yarating.
          </p>
        </div>

        <a
          className="mt-5 flex items-center justify-center gap-3 w-full border border-outline-variant/70 rounded py-3 font-label-md text-label-md text-on-surface hover:bg-surface-container transition-colors"
          href={googleHref}
        >
          <svg aria-hidden="true" className="w-5 h-5" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.3 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" />
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.3 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
          </svg>
          Google bilan davom etish
        </a>

        <div className="my-5 flex items-center gap-3 text-outline">
          <span className="h-px flex-1 bg-outline-variant/40" />
          <span className="font-label-sm text-label-sm uppercase tracking-wider">yoki</span>
          <span className="h-px flex-1 bg-outline-variant/40" />
        </div>

        <form className="space-y-3" noValidate onSubmit={submit}>
          {mode === "register" ? (
            <label className="block">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Ism-familiya *</span>
              <input
                autoComplete="name"
                className="mt-1.5 w-full bg-surface-container-low px-3 py-2.5 rounded font-body-md focus:outline-none focus:ring-1 focus:ring-[#B08A4A]"
                onChange={(event) => setName(event.target.value)}
                placeholder="Jamshid Mahmudov"
                ref={firstField}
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
              onChange={(event) => setEmail(event.target.value)}
              placeholder="siz@email.com"
              ref={mode === "login" ? firstField : undefined}
              required
              type="email"
              value={email}
            />
          </label>

          {mode === "register" ? (
            <label className="block">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Telefon (ixtiyoriy)</span>
              <input
                autoComplete="tel"
                className="mt-1.5 w-full bg-surface-container-low px-3 py-2.5 rounded font-body-md focus:outline-none focus:ring-1 focus:ring-[#B08A4A]"
                onChange={(event) => setPhone(event.target.value)}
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
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                className="w-full bg-transparent px-3 py-2.5 font-body-md focus:outline-none"
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Kamida 8 belgi"
                required
                type={show ? "text" : "password"}
                value={password}
              />
              <button
                aria-label={show ? "Parolni yashirish" : "Parolni ko'rsatish"}
                className="px-3 text-outline hover:text-on-surface"
                onClick={() => setShow((value) => !value)}
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">{show ? "visibility_off" : "visibility"}</span>
              </button>
            </div>
          </label>

          {mode === "register" ? (
            <label className="block">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Parolni takrorlang *</span>
              <input
                autoComplete="new-password"
                className="mt-1.5 w-full bg-surface-container-low px-3 py-2.5 rounded font-body-md focus:outline-none focus:ring-1 focus:ring-[#B08A4A]"
                minLength={8}
                onChange={(event) => setConfirm(event.target.value)}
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
            className="w-full bg-[#3C4232] text-[#F8F3E7] rounded py-3 font-label-md text-label-md tracking-[0.12em] uppercase hover:bg-[#2E3327] transition-colors disabled:opacity-60"
            disabled={busy}
            type="submit"
          >
            {busy ? "Bajarilmoqda…" : mode === "register" ? "Hisob yaratish" : "Kirish"}
          </button>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant/30 pt-4">
          <button
            className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary"
            onClick={() => {
              setError("");
              setMode(mode === "register" ? "login" : "register");
            }}
            type="button"
          >
            {mode === "register" ? "Hisobim bor — kirish" : "Hisobim yo'q — ro'yxatdan o'tish"}
          </button>
        </div>
      </div>
    </div>
  );
}
