"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import { useCart } from "@/lib/cart";
import { priceUzs } from "@/lib/format";
import { readProfile } from "@/lib/profile";
import { citiesForRegion, regionGroups } from "@/lib/regions";
import { useSiteSettings } from "@/lib/settings-context";
import type { Product } from "@/lib/types";

export default function ProductScreen({ product }: { product: Product }) {
  const { add } = useCart();
  const { settings } = useSiteSettings();
  const groups = regionGroups(settings.regions);
  const [ml, setMl] = useState(product.volumes[1]?.ml ?? product.volumes[0].ml);
  const [activeImage, setActiveImage] = useState(product.image);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998");
  const [region, setRegion] = useState(groups[0]?.name ?? "");
  const [district, setDistrict] = useState(groups[0]?.cities[0] ?? "");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [cartNote, setCartNote] = useState("");

  useEffect(() => {
    setMl(product.volumes[1]?.ml ?? product.volumes[0].ml);
    setActiveImage(product.image);
    setSuccess("");
    setError("");
  }, [product]);

  useEffect(() => {
    const profile = readProfile();
    if (!profile) return;
    if (profile.phone) setPhone(profile.phone);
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

  const volume = product.volumes.find((v) => v.ml === ml) ?? product.volumes[0];
  const unavailable = product.stock === 0 || product.stockStatus === "out_of_stock";

  async function submitOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (address.trim().length < 5) {
      setError("Aniq manzilni yozing: ko'cha, uy va xonadon raqami.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name, phone },
          region,
          district,
          address: address.trim(),
          note,
          items: [{ productId: product.id, ml: volume.ml, qty: 1 }],
          source: `Mahsulot sahifasi · ${product.name}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Buyurtma yuborilmadi");
      setSuccess(`Buyurtma kodi: ${data.code}`);
      setName("");
      setPhone("+998");
      setAddress("");
      setNote("");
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
        <div className="flex flex-col w-full">
          <div className="relative w-full max-w-7xl mx-auto px-margin md:px-margin-desktop py-space-lg lg:py-space-xl">
            <div className="flex items-center justify-between pb-space-md mb-space-lg">
              <div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm tracking-wider uppercase">
                <Link className="hover:text-primary transition-colors" href="/">
                  Bosh sahifa
                </Link>
                <span className="text-secondary/40">/</span>
                <Link className="hover:text-primary transition-colors" href={`/?family=${product.familyKey}`}>
                  {product.family}
                </Link>
                <span className="text-secondary/40">/</span>
                <span className="text-on-surface font-medium">{product.name}</span>
              </div>
              <div className="hidden sm:flex items-center gap-space-xs text-primary font-label-caps text-label-caps uppercase bg-secondary-container/50 px-space-sm py-1 rounded">
                <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                <span>{unavailable ? "Tugagan" : `Qoldiq: ${product.stock} ta`} · {product.sku}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-desktop items-start">
              <div className="lg:col-span-7 flex flex-col gap-space-lg">
                <div className="relative w-full aspect-[4/5] bg-surface-container-low rounded-xl shadow-xl overflow-hidden flex items-center justify-center p-space-lg group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="w-full h-full object-contain object-center media-blend transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                    alt={activeImage === product.notesImage ? `${product.name} notalari` : `${product.name} flakoni`}
                    src={activeImage}
                    fetchPriority="high"
                    decoding="async"
                  />
                  <div className="absolute top-space-md left-space-md flex flex-col gap-space-xs">
                    <span className="bg-surface-container-lowest/90 backdrop-blur-sm px-space-sm py-1 font-label-caps text-label-caps text-on-surface rounded shadow-sm">{product.family}</span>
                    <span className="bg-surface-container-lowest/90 backdrop-blur-sm px-space-sm py-1 font-label-caps text-label-caps text-tertiary rounded shadow-sm">
                      {product.volumes.map((v) => `${v.ml} ml`).join(" · ")}
                    </span>
                  </div>
                </div>

                {product.notesImage ? (
                  <div className="flex items-center gap-space-sm">
                    {[product.image, product.notesImage].map((src, i) => (
                      <button
                        key={`${src}-${i}`}
                        type="button"
                        onClick={() => setActiveImage(src)}
                        aria-label={i === 0 ? `${product.name} flakoni` : `${product.name} notalar rasmi`}
                        className={`relative w-20 aspect-[4/5] rounded-lg overflow-hidden bg-surface-container-low transition-all ${
                          activeImage === src ? "outline outline-2 outline-primary" : "opacity-70 hover:opacity-100"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          className="w-full h-full object-cover object-center"
                          alt={i === 0 ? `${product.name} flakoni` : `${product.name} notalari`}
                          src={src}
                          loading="lazy"
                          decoding="async"
                        />
                      </button>
                    ))}
                  </div>
                ) : null}

                <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm mt-space-sm space-y-space-md">
                  <div className="flex items-center justify-between">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">Olfaktor Piramida &amp; Kompozitsiya</h3>
                    <span className="font-label-sm text-label-sm text-secondary tracking-widest uppercase">{product.family}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-space-sm pt-space-xs">
                    <div className="bg-surface-container-low rounded-lg p-space-md space-y-space-xs">
                      <div className="flex items-start gap-space-xs text-tertiary">
                        <span className="material-symbols-outlined text-[18px] leading-4">wb_twilight</span>
                        <div className="leading-tight">
                          <span className="block font-label-caps text-label-caps uppercase">Bosh Notalar</span>
                          <span className="mt-0.5 block font-label-sm text-[10px] tracking-wider text-outline">0–20 daqiqa</span>
                        </div>
                      </div>
                      <p className="font-title-editorial text-title-editorial text-on-surface">{product.notes.top.join(" & ")}</p>
                    </div>
                    <div className="bg-surface-container rounded-lg p-space-md space-y-space-xs">
                      <div className="flex items-start gap-space-xs text-primary">
                        <span className="material-symbols-outlined text-[18px] leading-4">spa</span>
                        <div className="leading-tight">
                          <span className="block font-label-caps text-label-caps uppercase">Yurak Notalari</span>
                          <span className="mt-0.5 block font-label-sm text-[10px] tracking-wider text-outline">1–4 soat</span>
                        </div>
                      </div>
                      <p className="font-title-editorial text-title-editorial text-on-surface">{product.notes.mid.join(" & ")}</p>
                    </div>
                    <div className="bg-surface-container-high rounded-lg p-space-md space-y-space-xs">
                      <div className="flex items-start gap-space-xs text-on-surface">
                        <span className="material-symbols-outlined text-[18px] leading-4">local_fire_department</span>
                        <div className="leading-tight">
                          <span className="block font-label-caps text-label-caps uppercase">Asos Notalari</span>
                          <span className="mt-0.5 block font-label-sm text-[10px] tracking-wider text-outline">8–24 soat</span>
                        </div>
                      </div>
                      <p className="font-title-editorial text-title-editorial text-on-surface">{product.notes.base.join(" & ")}</p>
                    </div>
                  </div>
                  {product.longevityHours ? (
                    <div className="flex items-center justify-between gap-space-sm rounded-lg bg-surface-container-low px-space-md py-3">
                      <span className="font-label-sm text-label-sm text-on-surface-variant">Chidamlilik</span>
                      <strong className="font-body-md text-body-md text-on-surface">{product.longevityHours} soatgacha</strong>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col gap-space-lg">
                <div className="space-y-space-xs">
                  <div className="inline-flex items-center gap-1.5 px-space-sm py-1 bg-secondary-container/60 rounded text-on-secondary-container">
                    <span className="material-symbols-outlined text-[16px] text-tertiary">crown</span>
                    <span className="font-label-caps text-label-caps uppercase tracking-widest">{product.brand || settings.shopName}</span>
                  </div>
                  <h1 className="font-headline-lg text-headline-lg text-on-surface pt-space-xs font-normal">{product.name}</h1>
                  <div className="flex flex-wrap items-center gap-space-md pt-space-xs">
                    <span className="font-label-sm text-label-sm text-tertiary-container font-medium">{product.gender === "Unisex" ? "Universal" : product.gender}</span>
                    <span className="text-secondary/30">•</span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">{product.family}</span>
                    {product.longevityHours ? (
                      <>
                        <span className="text-secondary/30">•</span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant">{product.longevityHours} soatgacha</span>
                      </>
                    ) : null}
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant pt-space-xs leading-relaxed">{product.description}</p>
                </div>

                <div className="space-y-space-sm bg-surface-container-lowest p-space-md rounded-xl shadow-sm">
                  <div className="flex items-center justify-between">
                    <label className="font-label-caps text-label-caps uppercase text-on-surface">Hajm va Flakonni tanlang</label>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">Qadoq: Yog&apos;och quti + 2ml namuna</span>
                  </div>
                  <div className="grid grid-cols-2 gap-space-sm">
                    {product.volumes.map((v) => {
                      const active = v.ml === ml;
                      return (
                        <button
                          key={v.ml}
                          className={`p-space-md rounded-lg text-left transition-all ${
                            active ? "bg-secondary-container/40 shadow-sm outline outline-1 outline-primary" : "bg-surface-container-low hover:bg-surface-container"
                          }`}
                          type="button"
                          onClick={() => setMl(v.ml)}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-headline-sm text-headline-sm text-on-surface">{v.ml} ml</span>
                              {v.ml === 100 ? (
                                <span className="bg-primary text-on-primary font-label-caps text-[9px] px-1.5 py-0.5 rounded">Tavsiya</span>
                              ) : null}
                            </div>
                            <span
                              className={`material-symbols-outlined text-[20px] ${active ? "text-primary" : "text-outline opacity-0"}`}
                              style={active ? { fontVariationSettings: '"FILL" 1' } : undefined}
                            >
                              check_circle
                            </span>
                          </div>
                          <div className="font-body-md text-body-md font-semibold text-primary">{priceUzs(v.price)}</div>
                          <span className="font-label-sm text-label-sm text-on-surface-variant">
                            {v.ml === 50 ? "Ixcham sayohat shakli" : "Asl to'liq kolleksiya"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-md space-y-space-md">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-space-xs">
                      <span className="material-symbols-outlined text-primary text-[22px]">flash_on</span>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface">Tezkor Buyurtma</h2>
                    </div>
                    <span className="font-label-sm text-label-sm text-secondary font-medium">Ortiqcha ro&apos;yxatdan o&apos;tishsiz</span>
                  </div>
                  <form className="space-y-space-md" onSubmit={submitOrder}>
                    <div className="space-y-1">
                      <label className="font-label-sm text-label-sm text-on-surface" htmlFor="clientName">
                        Ismingiz
                      </label>
                      <div className="relative">
                        <input
                          className="w-full bg-surface-container-low text-on-surface placeholder:text-outline/70 px-space-md py-space-sm rounded-lg font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                          id="clientName"
                          placeholder="Masalan: Jamshid Aliyev"
                          required
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                        />
                        <span className="material-symbols-outlined absolute right-space-sm top-1/2 -translate-y-1/2 text-outline text-[18px]">person</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="font-label-sm text-label-sm text-on-surface" htmlFor="clientPhone">
                        Telefon raqamingiz
                      </label>
                      <div className="relative">
                        <input
                          className="w-full bg-surface-container-low text-on-surface placeholder:text-outline/70 px-space-md py-space-sm rounded-lg font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                          id="clientPhone"
                          maxLength={19}
                          placeholder="+998 90 123 45 67"
                          required
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                        />
                        <span className="material-symbols-outlined absolute right-space-sm top-1/2 -translate-y-1/2 text-outline text-[18px]">call</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                      <div className="space-y-1">
                        <label className="font-label-sm text-label-sm text-on-surface" htmlFor="clientRegion">
                          Viloyat
                        </label>
                        <select
                          className="w-full bg-surface-container-low text-on-surface px-space-md py-space-sm rounded-lg font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                          id="clientRegion"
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
                      <div className="space-y-1">
                        <label className="font-label-sm text-label-sm text-on-surface" htmlFor="clientDistrict">
                          Tuman / shahar
                        </label>
                        <select
                          className="w-full bg-surface-container-low text-on-surface px-space-md py-space-sm rounded-lg font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                          id="clientDistrict"
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                        >
                          {citiesForRegion(region).map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="font-label-sm text-label-sm text-on-surface" htmlFor="clientAddress">
                        Aniq manzil *
                      </label>
                      <div className="relative">
                        <input
                          className="w-full bg-surface-container-low text-on-surface placeholder:text-outline/70 px-space-md py-space-sm rounded-lg font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                          id="clientAddress"
                          placeholder="Aniq manzil yozilishi shart — ko'cha, uy, xonadon"
                          required
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                        />
                        <span className="material-symbols-outlined absolute right-space-sm top-1/2 -translate-y-1/2 text-outline text-[18px]">location_on</span>
                      </div>
                      <p className="font-label-sm text-label-sm text-outline">Ko&apos;cha, uy va xonadon raqamini aniq yozing.</p>
                    </div>
                    <div className="space-y-1">
                      <label className="font-label-sm text-label-sm text-on-surface" htmlFor="clientNote">
                        Izoh (ixtiyoriy)
                      </label>
                      <input
                        className="w-full bg-surface-container-low text-on-surface placeholder:text-outline/70 px-space-md py-space-sm rounded-lg font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                        id="clientNote"
                        placeholder="Masalan: 18:00 dan keyin yetkazing"
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                      />
                    </div>
                    <div className="flex items-baseline justify-between pt-space-xs">
                      <div className="space-y-0.5">
                        <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">Jami To&apos;lov:</span>
                        <div className="font-headline-md text-headline-md text-on-surface font-semibold">{priceUzs(volume.price)}</div>
                      </div>
                      <div className="text-right">
                        <span className="font-label-sm text-label-sm text-tertiary font-medium">Yetkazish: {region}</span>
                      </div>
                    </div>
                    <button
                      className="w-full bg-primary hover:bg-secondary text-on-primary font-label-md text-label-md uppercase tracking-widest py-space-md rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-space-xs active:scale-[0.99] disabled:opacity-60"
                      type="submit"
                      disabled={busy || unavailable}
                    >
                      <span className="material-symbols-outlined text-[20px]">shopping_cart_checkout</span>
                      <span>{busy ? "Yuborilmoqda…" : unavailable ? "Qoldiqda yo'q" : "1 bosishda buyurtma berish"}</span>
                    </button>
                    <button
                      className="w-full border border-primary/40 text-primary hover:bg-secondary-container/40 font-label-md text-label-md uppercase tracking-widest py-space-sm rounded-lg transition-all flex items-center justify-center gap-space-xs disabled:opacity-50 disabled:cursor-not-allowed"
                      type="button"
                      disabled={unavailable}
                      onClick={() => {
                        add({
                          productId: product.id,
                          slug: product.slug,
                          name: product.name,
                          ml: volume.ml,
                          price: volume.price,
                          image: product.image,
                        });
                        setCartNote(`${product.name} (${volume.ml}ml) savatga qo'shildi`);
                        setTimeout(() => setCartNote(""), 4000);
                      }}
                    >
                      <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
                      <span>Savatga qo&apos;shish</span>
                    </button>
                  </form>

                  {error ? <p className="font-body-sm text-body-sm text-error">{error}</p> : null}
                  {cartNote ? <p className="font-body-sm text-body-sm text-tertiary">{cartNote}</p> : null}

                  {success ? (
                    <div className="bg-secondary-container p-space-md rounded-lg space-y-space-xs transition-all">
                      <div className="flex items-center gap-space-xs text-on-secondary-container font-headline-sm text-headline-sm">
                        <span className="material-symbols-outlined text-primary text-[24px]">task_alt</span>
                        <span>Buyurtmangiz qabul qilindi!</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-secondary-container/80">{success}</p>
                    </div>
                  ) : null}
                </div>

                <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm space-y-space-sm">
                  <div className="flex items-start gap-space-sm">
                    <span className="material-symbols-outlined text-primary text-[22px] shrink-0 mt-0.5">verified</span>
                    <div>
                      <h4 className="font-body-md text-body-md font-medium text-on-surface">100% Original Frantsiya &amp; Shveytsariya Konsentratlari</h4>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{settings.shopName} mahsulotlari sifatli konsentratlar asosida tayyorlanadi.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-space-sm">
                    <span className="material-symbols-outlined text-primary text-[22px] shrink-0 mt-0.5">rocket_launch</span>
                    <div>
                      <h4 className="font-body-md text-body-md font-medium text-on-surface">Dastafka: Egasi O&apos;zi Yetkazadi</h4>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">Yetkazib berishni do&apos;kon egasi shaxsan o&apos;zi yoki taksi orqali amalga oshiradi. Odatda 24 soat ichida tanlangan viloyat bo&apos;ylab qo&apos;lingizda bo&apos;ladi.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-space-sm">
                    <span className="material-symbols-outlined text-primary text-[22px] shrink-0 mt-0.5">award_star</span>
                    <div>
                      <h4 className="font-body-md text-body-md font-medium text-on-surface">Xarid Oldidan Sinash Imkoniyati</h4>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">Har bir buyurtmaga 2ml namuna qo&apos;shiladi. Quti ochilmasdan oldin xushbo&apos;yni sinab ko&apos;rishingiz mumkin.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
