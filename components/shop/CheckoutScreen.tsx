"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import { useCart } from "@/lib/cart";
import { priceUzs, uzs } from "@/lib/format";
import { readProfile, saveProfile, saveProfileRemote } from "@/lib/profile";
import { citiesForRegion, regionGroups } from "@/lib/regions";
import { useSiteSettings } from "@/lib/settings-context";
import type { Order } from "@/lib/types";

export default function CheckoutScreen() {
  const { items, total, count, setQty, remove, clear, ready } = useCart();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const { settings } = useSiteSettings();
  const groups = regionGroups(settings.regions);
  const [phone, setPhone] = useState("+998");
  const [region, setRegion] = useState(groups[0]?.name ?? "");
  const [district, setDistrict] = useState(groups[0]?.cities[0] ?? "");
  const [street, setStreet] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState<Order | null>(null);
  const supportPhone = settings.phone;

  useEffect(() => {
    const profile = readProfile();
    if (!profile) return;
    if (profile.phone) setPhone(profile.phone);
    if (profile.street) setStreet(profile.street);
    const allowed = regionGroups(settings.regions);
    const matchedGroup =
      (profile.region ? allowed.find((g) => g.name === profile.region) : undefined) ??
      allowed.find((g) => g.cities.some((c) => c === profile.district));
    if (matchedGroup) {
      setRegion(matchedGroup.name);
      const cities = citiesForRegion(matchedGroup.name);
      setDistrict(profile.district && cities.includes(profile.district) ? profile.district : cities[0] ?? "");
    }
  }, [settings.regions]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!items.length) {
      setError("Savat bo'sh. Avval katalogdan atir tanlang.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name: `${firstName} ${lastName}`.trim(), phone },
          region,
          district,
          address: street,
          items: items.map((i) => ({ productId: i.productId, ml: i.ml, qty: i.qty })),
          note,
          source: "Buyurtma sahifasi · savat",
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Buyurtma yuborilmadi");
      setPlaced(json as Order);
      saveProfile({ name: `${firstName} ${lastName}`.trim(), phone, region, district, street });
      saveProfileRemote({
        name: `${firstName} ${lastName}`.trim(),
        phone,
        region,
        district,
        street,
        note,
        source: "Buyurtma sahifasi",
      });
      clear();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xatolik yuz berdi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="w-full pt-20 bg-surface min-h-screen">
        <section className="max-w-7xl mx-auto px-margin md:px-margin-desktop py-space-lg lg:py-space-xl">
          <div className="border-b border-outline-variant/30 pb-space-md">
            <span className="font-label-caps text-label-caps uppercase tracking-widest text-primary">Nafis Va Ishonchli</span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface font-normal">Buyurtmani Rasmiylashtirish</h1>
          </div>

          {placed ? (
            <div className="max-w-2xl mx-auto mt-space-xl bg-surface-container-lowest p-space-xl rounded-lg shadow-sm text-center space-y-space-md">
              <span className="material-symbols-outlined text-[48px] text-primary">task_alt</span>
              <h2 className="font-headline-md text-headline-md text-on-surface">Buyurtmangiz qabul qilindi</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Buyurtma kodi: <strong className="text-on-surface">{placed.code}</strong>.
              </p>
              <Link className="inline-block px-space-lg py-space-sm bg-primary text-on-primary rounded-DEFAULT font-label-md text-label-md" href="/">
                Katalogga qaytish
              </Link>
            </div>
          ) : (
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-gutter-desktop items-start mt-space-lg">
              <form className={`lg:col-span-8 space-y-space-lg ${items.length ? "order-2 lg:order-none" : ""}`} onSubmit={submit}>
                <div className="bg-surface-container-lowest p-space-lg rounded-lg shadow-sm space-y-space-md">
                  <div className="flex items-center gap-space-xs pb-space-xs border-b border-outline-variant/30">
                    <span className="material-symbols-outlined text-primary">person</span>
                    <h2 className="font-title-editorial text-title-editorial text-on-surface">Xaridor Ma&apos;lumotlari</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                    <div>
                      <label className="block font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant">Ism *</label>
                      <input
                        className="w-full bg-surface-container-low text-on-surface px-space-md py-3 rounded-DEFAULT font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest transition-all placeholder:text-on-surface-variant/40"
                        placeholder="Masalan: Jamshid"
                        required
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant">Familiya *</label>
                      <input
                        className="w-full bg-surface-container-low text-on-surface px-space-md py-3 rounded-DEFAULT font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest transition-all placeholder:text-on-surface-variant/40"
                        placeholder="Masalan: Mahmudov"
                        required
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant">Telefon Raqami *</label>
                    <input
                      className="w-full bg-surface-container-low text-on-surface px-space-md py-3 rounded-DEFAULT font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest transition-all placeholder:text-on-surface-variant/40"
                      placeholder="+998 90 123 45 67"
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div className="bg-surface-container-lowest p-space-lg rounded-lg shadow-sm space-y-space-md">
                  <div className="flex items-center gap-space-xs pb-space-xs border-b border-outline-variant/30">
                    <span className="material-symbols-outlined text-primary">local_shipping</span>
                    <h2 className="font-title-editorial text-title-editorial text-on-surface">Yetkazib Berish Manzili</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                    <div>
                      <label className="block font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant">Viloyat *</label>
                      <select
                        className="w-full bg-surface-container-low text-on-surface px-space-md py-3 rounded-DEFAULT font-body-md text-body-md focus:outline-none"
                        value={region}
                        onChange={(e) => {
                          const next = e.target.value;
                          setRegion(next);
                          setDistrict(citiesForRegion(next)[0] ?? "");
                        }}
                      >
                        {groups.map((g) => (
                          <option key={g.name} value={g.name}>
                            {g.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant">Tuman / Shahar *</label>
                      <select
                        className="w-full bg-surface-container-low text-on-surface px-space-md py-3 rounded-DEFAULT font-body-md text-body-md focus:outline-none"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                      >
                        {(citiesForRegion(region) ?? []).map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant">Aniq manzil *</label>
                    <input
                      className="w-full bg-surface-container-low text-on-surface px-space-md py-3 rounded-DEFAULT font-body-md text-body-md focus:outline-none placeholder:text-on-surface-variant/40"
                      placeholder="Aniq manzil yozilishi shart — ko'cha, uy, xonadon"
                      required
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant">Yetkazish bo&apos;yicha eslatma</label>
                    <input
                      className="w-full bg-surface-container-low text-on-surface px-space-md py-3 rounded-DEFAULT font-body-md text-body-md focus:outline-none placeholder:text-on-surface-variant/40"
                      placeholder="Masalan: 18:00 dan keyin"
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </div>
                  <div className="p-space-sm bg-surface-container rounded-DEFAULT flex items-start gap-space-sm">
                    <span className="material-symbols-outlined text-primary text-[20px]">local_shipping</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-tight">
                      Buyurtmani do&apos;kon egasi shaxsan o&apos;zi yoki taksi orqali yetkazib beradi. {region || "Tanlangan viloyat"}{" "}
                      bo&apos;ylab yetkazib berish amalga oshiriladi.
                    </p>
                  </div>
                </div>

                {error ? <p className="font-body-sm text-body-sm text-error">{error}</p> : null}

                <button
                  className="w-full h-[54px] bg-primary text-on-primary hover:bg-secondary rounded-DEFAULT transition-all duration-200 flex items-center justify-center gap-space-sm font-label-md text-label-md uppercase tracking-widest shadow-md disabled:opacity-60"
                  type="submit"
                  disabled={busy || !ready || items.length === 0}
                >
                  <span className="material-symbols-outlined">lock</span>
                  <span>
                    {busy
                      ? "Yuborilmoqda…"
                      : items.length === 0
                        ? "Savat bo'sh — mahsulot tanlang"
                        : `Buyurtmani tasdiqlash · ${priceUzs(total)}`}
                  </span>
                </button>
              </form>

              <aside className={`lg:col-span-4 space-y-space-md ${items.length ? "order-1 lg:order-none" : ""}`}>
                <div className="bg-surface-container-lowest p-space-lg rounded-lg shadow-sm">
                  <div className="flex items-center justify-between pb-space-md">
                    <h3 className="font-title-editorial text-title-editorial text-on-surface">Buyurtma Mazmuni</h3>
                    <span className="font-label-caps text-label-caps uppercase bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded-full">{count} ta mahsulot</span>
                  </div>

                  <div className="space-y-space-md py-space-md">
                    {items.map((item) => (
                      <div key={`${item.productId}-${item.ml}`} className="flex items-center gap-space-md">
                        <div className="w-16 h-20 bg-surface-container-low rounded-DEFAULT flex items-center justify-center shrink-0 overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img className="w-full h-full object-contain media-blend" alt={item.name} src={item.image} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <Link href={`/mahsulot/${item.slug}`} className="font-title-editorial text-title-editorial text-on-surface truncate block hover:text-primary">
                            {item.name}
                          </Link>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">{item.ml}ml</p>
                          <div className="flex items-center gap-2 mt-1">
                            <button className="w-6 h-6 rounded bg-surface-container font-label-md" type="button" onClick={() => setQty(item.productId, item.ml, item.qty - 1)}>
                              −
                            </button>
                            <span className="font-label-md text-label-md">{item.qty}</span>
                            <button className="w-6 h-6 rounded bg-surface-container font-label-md" type="button" onClick={() => setQty(item.productId, item.ml, item.qty + 1)}>
                              +
                            </button>
                            <button className="font-label-sm text-label-sm text-error underline ml-1" type="button" onClick={() => remove(item.productId, item.ml)}>
                              O&apos;chirish
                            </button>
                          </div>
                        </div>
                        <span className="font-label-md text-label-md text-on-surface font-semibold whitespace-nowrap">{uzs(item.price * item.qty)}</span>
                      </div>
                    ))}
                    {items.length === 0 ? (
                      <div className="text-center py-space-md">
                        <p className="font-body-sm text-body-sm text-on-surface-variant">Savat bo&apos;sh.</p>
                        <Link href="/" className="font-label-md text-label-md text-primary underline">
                          Katalogdan tanlash
                        </Link>
                      </div>
                    ) : null}
                  </div>

                  <div className="space-y-space-xs py-space-md bg-surface-container-low px-space-md rounded-DEFAULT">
                    <div className="flex justify-between font-body-sm text-body-sm text-on-surface-variant">
                      <span>Mahsulotlar summasi</span>
                      <span>{priceUzs(total)}</span>
                    </div>
                    <div className="flex justify-between font-body-sm text-body-sm text-on-surface-variant">
                      <span>Yetkazib berish</span>
                      <span className="text-secondary font-medium uppercase tracking-wider font-label-caps text-label-caps">{region || "Viloyat"} bo&apos;ylab</span>
                    </div>
                  </div>

                  <div className="pt-space-md flex items-baseline justify-between">
                    <div>
                      <span className="font-label-caps text-label-caps uppercase tracking-widest text-on-surface-variant block">Jami To&apos;lov Miqdori</span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">Barcha soliqlar kiritilgan</span>
                    </div>
                    <span className="font-headline-md text-headline-md text-inverse-surface font-serif">{uzs(total)}</span>
                  </div>

                  <div className="mt-space-lg p-space-sm bg-surface-container flex items-center gap-space-sm rounded-DEFAULT">
                    <span className="material-symbols-outlined text-secondary text-[20px]">verified</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-tight">100% asl ifor va zavod muhriga ega mahsulotlar kafolati.</p>
                  </div>
                </div>

                <div className="bg-surface-container-lowest p-space-md rounded-lg flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-space-sm">
                    <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed">
                      <span className="material-symbols-outlined text-[20px]">support_agent</span>
                    </div>
                    <div>
                      <p className="font-label-md text-label-md text-on-surface">Savollaringiz bormi?</p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">Parfyum konsyerji yordamga tayyor</p>
                    </div>
                  </div>
                  <a
                    className="text-secondary hover:text-primary font-label-md text-label-md tracking-wider"
                    href={`tel:${supportPhone.replace(/[^\d+]/g, "")}`}
                  >
                    Aloqa
                  </a>
                </div>
              </aside>

              <div className="lg:col-span-12 flex items-center justify-center gap-space-sm bg-surface-container-low rounded-DEFAULT px-space-md py-space-sm">
                <span className="material-symbols-outlined text-primary text-[18px]">scale</span>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-center">
                  Yetkazib berish 50 ml va 100 ml hajmdagi atirlar uchun amal qiladi.
                </p>
              </div>
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
