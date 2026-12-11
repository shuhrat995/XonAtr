"use client";

import { useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import type { SiteSettings } from "@/lib/types";

const EMPTY: SiteSettings = {
  phone: "",
  email: "",
  address: "",
  hours: "",
  telegram: "",
  instagram: "",
};

export default function AdminSettings() {
  const [form, setForm] = useState<SiteSettings>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error("Aloqa ma'lumotlari yuklanmadi");
        return r.json() as Promise<SiteSettings>;
      })
      .then((data) => setForm({ ...EMPTY, ...data }))
      .catch((err) => setError(err instanceof Error ? err.message : "Aloqa ma'lumotlari yuklanmadi"))
      .finally(() => setLoading(false));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Saqlanmadi");
      setForm({ ...EMPTY, ...json });
      setMessage("Aloqa ma'lumotlari saqlandi. Footer va buyurtma sahifasi yangilandi.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xatolik yuz berdi");
    } finally {
      setBusy(false);
    }
  }

  const telHref = `tel:${form.phone.replace(/[^\d+]/g, "")}`;

  return (
    <AdminShell active="settings">
      <div className="mt-space-md mb-space-lg">
        <span className="font-label-caps text-label-caps uppercase text-tertiary">Aloqa Boshqaruvi</span>
        <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">Aloqa &amp; Sozlamalar</h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Bu yerdagi ma&apos;lumotlar saytning footer&apos;i, buyurtma sahifasi va qo&apos;llab-quvvatlash blokida bir xil ko&apos;rinadi.
        </p>
      </div>

      {loading ? <p className="font-body-sm text-body-sm text-on-surface-variant">Yuklanmoqda…</p> : null}

      <form onSubmit={save} className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-desktop items-start">
        <div className="xl:col-span-7 bg-surface-container-lowest rounded p-space-lg shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-space-md">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
            <label className="block font-label-sm text-label-sm text-on-surface">
              Telefon raqami *
              <input
                className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none"
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+998 71 200 00 00"
              />
            </label>
            <label className="block font-label-sm text-label-sm text-on-surface">
              Email *
              <input
                className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="concierge@xonatir.uz"
              />
            </label>
          </div>

          <label className="block font-label-sm text-label-sm text-on-surface">
            Manzil *
            <input
              className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Xorazm viloyati, Urganch shahri, ..."
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
            <label className="block font-label-sm text-label-sm text-on-surface">
              Ish vaqti
              <input
                className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none"
                value={form.hours}
                onChange={(e) => setForm({ ...form, hours: e.target.value })}
                placeholder="Dushanba–Shanba, 09:00–20:00"
              />
            </label>
            <label className="block font-label-sm text-label-sm text-on-surface">
              Telegram
              <input
                className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none"
                value={form.telegram}
                onChange={(e) => setForm({ ...form, telegram: e.target.value })}
                placeholder="@xonatir"
              />
            </label>
            <label className="block font-label-sm text-label-sm text-on-surface">
              Instagram
              <input
                className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none"
                value={form.instagram}
                onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                placeholder="@xonatir.parfum"
              />
            </label>
          </div>

          {error ? <p className="font-body-sm text-body-sm text-error">{error}</p> : null}
          {message ? <p className="font-body-sm text-body-sm text-tertiary">{message}</p> : null}

          <div className="flex justify-end pt-space-xs">
            <button
              type="submit"
              disabled={busy || loading}
              className="px-space-lg py-2.5 bg-primary text-on-primary rounded font-label-md text-label-md hover:bg-secondary transition-colors disabled:opacity-60"
            >
              {busy ? "Saqlanmoqda…" : "Aloqa ma'lumotlarini saqlash"}
            </button>
          </div>
        </div>

        <div className="xl:col-span-5 bg-surface-container-lowest rounded p-space-lg shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-space-md">
          <span className="font-label-caps text-label-caps uppercase tracking-widest text-outline">Saytda ko&apos;rinishi</span>
          <div className="space-y-space-xs">
            <h3 className="font-label-caps text-label-caps uppercase tracking-widest text-primary">Aloqa &amp; Manzil</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{form.address || "Manzil kiritilmagan"}</p>
            <a className="font-body-sm text-body-sm text-on-surface-variant block hover:text-primary" href={telHref}>
              {form.phone || "Telefon kiritilmagan"}
            </a>
            <a className="font-body-sm text-body-sm text-on-surface-variant block hover:text-primary" href={`mailto:${form.email}`}>
              {form.email || "Email kiritilmagan"}
            </a>
            {form.hours ? <p className="font-body-sm text-body-sm text-on-surface-variant">{form.hours}</p> : null}
          </div>
          <div className="border-t border-outline-variant/30 pt-space-sm space-y-1">
            <p className="font-label-sm text-label-sm text-on-surface">Telegram: <span className="text-on-surface-variant">{form.telegram || "—"}</span></p>
            <p className="font-label-sm text-label-sm text-on-surface">Instagram: <span className="text-on-surface-variant">{form.instagram || "—"}</span></p>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Saqlaganingizdan so&apos;ng footer va buyurtma sahifasidagi aloqa bloklari shu ma&apos;lumotlarni avtomatik oladi.
          </p>
        </div>
      </form>

    </AdminShell>
  );
}
