"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSiteSettings } from "@/lib/settings-context";

/** Atelye uchun maxfiy login/parol formasi. Havolalar va ro'yxatdan o'tish yo'q. */
export default function AdminLoginScreen({ next }: { next: string }) {
  const router = useRouter();
  const { settings } = useSiteSettings();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Kirish amalga oshmadi");
      router.replace(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kirish amalga oshmadi");
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <form
        className="w-full max-w-sm bg-surface-container-lowest rounded-lg shadow-[0_24px_80px_rgba(46,42,32,0.16)] p-space-lg"
        onSubmit={submit}
      >
        <div className="flex items-center gap-3 mb-space-md">
          <span className="w-9 h-9 rounded-full border border-[#D8B878]/60 flex items-center justify-center text-[#8a6d34] font-headline-sm text-headline-sm">
            {(settings.shopName.trim()[0] ?? "A").toUpperCase()}
          </span>
          <div>
            <p className="font-label-caps text-label-caps tracking-[0.28em] uppercase text-on-surface-variant">{settings.shopName}</p>
            <p className="font-label-sm text-label-sm tracking-[0.24em] uppercase text-tertiary">Atelier</p>
          </div>
        </div>

        <h1 className="font-headline-sm text-headline-sm text-on-surface mb-1">Atelye kirishi</h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">
          Bu sahifa faqat administrator uchun.
        </p>

        <label className="block font-label-sm text-label-sm text-on-surface">
          Login
          <input
            autoComplete="username"
            className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded-lg font-body-md focus:outline-none"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>

        <label className="block font-label-sm text-label-sm text-on-surface mt-space-sm">
          Parol
          <div className="relative">
            <input
              autoComplete="current-password"
              className="mt-1 w-full bg-surface-container-low px-space-md py-2 pr-12 rounded-lg font-body-md focus:outline-none"
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container"
              onClick={() => setShow((current) => !current)}
              aria-label={show ? "Parolni yashirish" : "Parolni ko'rsatish"}
            >
              <span className="material-symbols-outlined text-[20px]">{show ? "visibility_off" : "visibility"}</span>
            </button>
          </div>
        </label>

        {error ? <p className="mt-space-sm font-body-sm text-body-sm text-error">{error}</p> : null}

        <button
          className="mt-space-md w-full bg-primary text-on-primary rounded-lg py-2.5 font-label-md text-label-md hover:bg-secondary transition-colors disabled:opacity-60"
          disabled={busy}
          type="submit"
        >
          {busy ? "Tekshirilmoqda…" : "Kirish"}
        </button>
      </form>
    </div>
  );
}
