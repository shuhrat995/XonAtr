"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { useSiteSettings } from "@/lib/settings-context";
import { ALL_REGION_NAMES } from "@/lib/regions";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import type { SiteSettings } from "@/lib/types";

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="block font-label-sm text-label-sm text-on-surface">
      {label}
      {children}
      {hint ? <span className="mt-1 block font-label-sm text-label-sm text-outline">{hint}</span> : null}
    </label>
  );
}

export default function AdminSettings() {
  const router = useRouter();
  const { demoMode } = useSiteSettings();
  const [form, setForm] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error("Sozlamalar yuklanmadi");
        return r.json() as Promise<SiteSettings>;
      })
      .then((data) => setForm({ ...DEFAULT_SETTINGS, ...data }))
      .catch((err) => setError(err instanceof Error ? err.message : "Sozlamalar yuklanmadi"))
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
      setForm({ ...DEFAULT_SETTINGS, ...json });
      setMessage("Sozlamalar saqlandi. Sayt brendi, ranglari, manzillar va huquqiy sahifalar yangilandi.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xatolik yuz berdi");
    } finally {
      setBusy(false);
    }
  }

  function toggleRegion(region: string) {
    setForm((current) => {
      const enabled = current.regions.includes(region);
      const regions = enabled
        ? current.regions.filter((item) => item !== region)
        : [...current.regions, region];
      return { ...current, regions };
    });
  }

  function setColor(key: keyof SiteSettings["colors"], value: string) {
    setForm((current) => ({ ...current, colors: { ...current.colors, [key]: value } }));
  }

  const telHref = `tel:${form.phone.replace(/[^\d+]/g, "")}`;
  const disabled = demoMode || busy || loading;

  return (
    <AdminShell active="settings">
      <div className="mt-space-md mb-space-lg">
        <span className="font-label-caps text-label-caps uppercase text-tertiary">White-label Boshqaruvi</span>
        <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">Sayt &amp; Brend Sozlamalari</h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Do&apos;kon nomi, logotipi, ranglari, aloqa ma&apos;lumotlari, yetkazib berish viloyatlari va ulgurji narx rejimi shu yerdan boshqariladi.
        </p>
      </div>

      {loading ? <p className="font-body-sm text-body-sm text-on-surface-variant">Yuklanmoqda…</p> : null}

      <form onSubmit={save} className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-desktop items-start">
        <div className="xl:col-span-8 space-y-space-md">
          <section className="bg-surface-container-lowest rounded p-space-lg shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-space-md">
            <div>
              <span className="font-label-caps text-label-caps uppercase tracking-widest text-outline">Brend</span>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">Do&apos;kon nomi va identifikatsiya</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
              <Field label="Do'kon nomi *">
                <input
                  className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none disabled:opacity-60"
                  disabled={disabled}
                  required
                  value={form.shopName}
                  onChange={(e) => setForm({ ...form, shopName: e.target.value })}
                  placeholder="Masalan: Aura Parfum"
                />
              </Field>
              <Field label="Shior (tagline) *">
                <input
                  className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none disabled:opacity-60"
                  disabled={disabled}
                  required
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  placeholder="Mualliflik atirlar atelyesi"
                />
              </Field>
            </div>
            <Field label="Sayt tavsifi (SEO description) *" hint="Qidiruv tizimlari va ijtimoiy tarmoqlarda ko'rinadi.">
              <textarea
                className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none resize-none disabled:opacity-60"
                disabled={disabled}
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Do'kon haqida qisqacha tavsif"
              />
            </Field>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
              <Field label="Logotip URL" hint="Masalan: /images/logo.png yoki https://...">
                <div className="mt-1 flex items-center gap-space-sm">
                  <div className="w-24 h-14 bg-surface-container-low rounded flex items-center justify-center overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt={form.shopName} className="max-w-full max-h-full object-contain" src={form.logoUrl} />
                  </div>
                  <input
                    className="flex-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none disabled:opacity-60"
                    disabled={disabled}
                    value={form.logoUrl}
                    onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                  />
                </div>
              </Field>
              <Field label="Favicon URL" hint="SVG, PNG yoki ICO havolasi.">
                <div className="mt-1 flex items-center gap-space-sm">
                  <div className="w-10 h-10 bg-surface-container-low rounded flex items-center justify-center overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt="Favicon" className="w-full h-full object-contain" src={form.faviconUrl} />
                  </div>
                  <input
                    className="flex-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none disabled:opacity-60"
                    disabled={disabled}
                    value={form.faviconUrl}
                    onChange={(e) => setForm({ ...form, faviconUrl: e.target.value })}
                  />
                </div>
              </Field>
            </div>
          </section>

          <section className="bg-surface-container-lowest rounded p-space-lg shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-space-md">
            <div>
              <span className="font-label-caps text-label-caps uppercase tracking-widest text-outline">Dizayn</span>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">Brend ranglari</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md">
              {(
                [
                  ["primary", "Asosiy rang"],
                  ["secondary", "Ikkinchi rang"],
                  ["tertiary", "Uchinchi rang"],
                ] as const
              ).map(([key, label]) => (
                <Field key={key} label={label}>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      aria-label={`${label} tanlash`}
                      className="w-10 h-10 rounded bg-transparent cursor-pointer disabled:opacity-60"
                      disabled={disabled}
                      type="color"
                      value={form.colors[key]}
                      onChange={(e) => setColor(key, e.target.value)}
                    />
                    <input
                      className="flex-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md uppercase focus:outline-none disabled:opacity-60"
                      disabled={disabled}
                      maxLength={7}
                      pattern="^#[0-9a-fA-F]{6}$"
                      value={form.colors[key]}
                      onChange={(e) => setColor(key, e.target.value)}
                    />
                  </div>
                </Field>
              ))}
            </div>
          </section>

          <section className="bg-surface-container-lowest rounded p-space-lg shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-space-md">
            <div>
              <span className="font-label-caps text-label-caps uppercase tracking-widest text-outline">Aloqa</span>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">Kontakt ma&apos;lumotlari</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
              <Field label="Telefon raqami *">
                <input
                  className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none disabled:opacity-60"
                  disabled={disabled}
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+998 71 200 00 00"
                />
              </Field>
              <Field label="Email *">
                <input
                  className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none disabled:opacity-60"
                  disabled={disabled}
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="hello@example.com"
                />
              </Field>
            </div>
            <Field label="Manzil *">
              <input
                className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none disabled:opacity-60"
                disabled={disabled}
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Toshkent shahri, Amir Temur ko'chasi, 1-uy"
              />
            </Field>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
              <Field label="Ish vaqti">
                <input
                  className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none disabled:opacity-60"
                  disabled={disabled}
                  value={form.hours}
                  onChange={(e) => setForm({ ...form, hours: e.target.value })}
                  placeholder="Dushanba–Shanba, 09:00–20:00"
                />
              </Field>
              <Field label="Telegram">
                <input
                  className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none disabled:opacity-60"
                  disabled={disabled}
                  value={form.telegram}
                  onChange={(e) => setForm({ ...form, telegram: e.target.value })}
                  placeholder="@dokon"
                />
              </Field>
              <Field label="Instagram">
                <input
                  className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none disabled:opacity-60"
                  disabled={disabled}
                  value={form.instagram}
                  onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                  placeholder="@dokon.parfum"
                />
              </Field>
            </div>
          </section>

          <section className="bg-surface-container-lowest rounded p-space-lg shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-space-md">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="font-label-caps text-label-caps uppercase tracking-widest text-outline">Yetkazib berish</span>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">Viloyatlar va ulgurji rejim</h2>
              </div>
              <button
                className="font-label-sm text-label-sm underline text-on-surface-variant hover:text-primary disabled:opacity-50"
                disabled={disabled}
                type="button"
                onClick={() => setForm({ ...form, regions: [...ALL_REGION_NAMES] })}
              >
                Barchasini tanlash
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {ALL_REGION_NAMES.map((region) => {
                const checked = form.regions.includes(region);
                return (
                  <label
                    key={region}
                    className="flex items-center gap-2 px-space-sm py-2 rounded bg-surface-container-low font-body-sm text-body-sm cursor-pointer"
                  >
                    <input
                      className="accent-[#625c4a]"
                      checked={checked}
                      disabled={disabled}
                      type="checkbox"
                      onChange={() => toggleRegion(region)}
                    />
                    <span>{region}</span>
                  </label>
                );
              })}
            </div>
            <label className="flex items-start gap-2 p-space-sm rounded bg-surface-container-low cursor-pointer">
              <input
                checked={form.wholesaleEnabled}
                className="mt-1 accent-[#625c4a]"
                disabled={disabled}
                type="checkbox"
                onChange={(e) => setForm({ ...form, wholesaleEnabled: e.target.checked })}
              />
              <span>
                <span className="block font-label-md text-label-md text-on-surface">Ulgurji narx maydonini yoqish</span>
                <span className="block font-body-sm text-body-sm text-on-surface-variant">
                  Yoqilganda admin katalogida mahsulotning optom narxini kiritish va tahrirlash mumkin bo&apos;ladi. Optom narx mijozlarga hech qachon ko&apos;rinmaydi.
                </span>
              </span>
            </label>
          </section>

          {error ? <p className="font-body-sm text-body-sm text-error">{error}</p> : null}
          {message ? <p className="font-body-sm text-body-sm text-tertiary">{message}</p> : null}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={disabled}
              className="px-space-lg py-2.5 bg-primary text-on-primary rounded font-label-md text-label-md hover:bg-secondary transition-colors disabled:opacity-60"
            >
              {busy ? "Saqlanmoqda…" : "Barcha sozlamalarni saqlash"}
            </button>
          </div>
        </div>

        <aside className="xl:col-span-4 bg-surface-container-lowest rounded p-space-lg shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-space-md xl:sticky xl:top-24">
          <span className="font-label-caps text-label-caps uppercase tracking-widest text-outline">Saytda ko&apos;rinishi</span>
          <div className="space-y-space-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={form.shopName} className="h-12 w-auto object-contain" src={form.logoUrl} />
            <h3 className="font-headline-sm text-headline-sm text-on-surface">{form.shopName}</h3>
            <p className="font-label-caps text-label-caps uppercase tracking-widest text-tertiary">{form.tagline}</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{form.description}</p>
          </div>
          <div className="border-t border-outline-variant/30 pt-space-sm space-y-1">
            <p className="font-body-sm text-body-sm text-on-surface-variant">{form.address || "Manzil kiritilmagan"}</p>
            <a className="font-body-sm text-body-sm text-on-surface-variant block hover:text-primary" href={telHref}>
              {form.phone || "Telefon kiritilmagan"}
            </a>
            <a className="font-body-sm text-body-sm text-on-surface-variant block hover:text-primary" href={`mailto:${form.email}`}>
              {form.email || "Email kiritilmagan"}
            </a>
            {form.hours ? <p className="font-body-sm text-body-sm text-on-surface-variant">{form.hours}</p> : null}
            {form.telegram ? <p className="font-label-sm text-label-sm text-on-surface">Telegram: {form.telegram}</p> : null}
            {form.instagram ? <p className="font-label-sm text-label-sm text-on-surface">Instagram: {form.instagram}</p> : null}
          </div>
          <div className="border-t border-outline-variant/30 pt-space-sm space-y-2">
            <p className="font-label-sm text-label-sm text-outline">Rang palitrasi</p>
            <div className="flex gap-2">
              {(["primary", "secondary", "tertiary"] as const).map((key) => (
                <div key={key} className="flex-1">
                  <div className="h-10 rounded" style={{ backgroundColor: form.colors[key] }} />
                  <p className="mt-1 font-label-sm text-label-sm text-on-surface-variant uppercase">{form.colors[key]}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-outline-variant/30 pt-space-sm space-y-1">
            <p className="font-label-sm text-label-sm text-on-surface">
              Yetkazib berish: <span className="text-on-surface-variant">{form.regions.length} viloyat</span>
            </p>
            <p className="font-label-sm text-label-sm text-on-surface">
              Ulgurji rejim: <span className="text-on-surface-variant">{form.wholesaleEnabled ? "Yoqilgan" : "O'chirilgan"}</span>
            </p>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Saqlaganingizdan so&apos;ng sayt sarlavhasi, logotipi, ranglari, footer, buyurtma sahifasi va maxfiylik/oferta hujjatlari avtomatik yangilanadi.
          </p>
        </aside>
      </form>
    </AdminShell>
  );
}
