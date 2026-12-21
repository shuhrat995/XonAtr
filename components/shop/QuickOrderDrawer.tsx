"use client";

import { useEffect, useState } from "react";
import { priceUzs } from "@/lib/format";
import { readProfile } from "@/lib/profile";
import { citiesForRegion, regionGroups } from "@/lib/regions";
import { useSiteSettings } from "@/lib/settings-context";
import type { Product } from "@/lib/types";

type Props = {
  product: Product | null;
  onClose: () => void;
  onPlaced: (code: string) => void;
};

export default function QuickOrderDrawer({ product, onClose, onPlaced }: Props) {
  const { settings } = useSiteSettings();
  const groups = regionGroups(settings.regions);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998");
  const [region, setRegion] = useState(groups[0]?.name ?? "");
  const [district, setDistrict] = useState(groups[0]?.cities[0] ?? "");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [ml, setMl] = useState<number>(100);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const profile = readProfile();
    if (!profile) return;
    if (profile.phone) setPhone(profile.phone);
    if (profile.street) setAddress(profile.street);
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

  useEffect(() => {
    if (product) {
      setMl(product.volumes[1]?.ml ?? product.volumes[0].ml);
      setQty(1);
      setError("");
    }
  }, [product]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const volume = product?.volumes.find((v) => v.ml === ml) ?? product?.volumes[0];
  const total = (volume?.price ?? 0) * qty;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!product || !volume) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name, phone },
          region,
          district,
          address,
          note,
          items: [{ productId: product.id, ml: volume.ml, qty }],
          source: "Tezkor buyurtma",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Buyurtma yuborilmadi");
      onPlaced(data.code);
      const profile = readProfile();
      setName("");
      setPhone(profile?.phone || "+998");
      setAddress(profile?.street || "");
      setNote("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xatolik yuz berdi");
    } finally {
      setBusy(false);
    }
  }

  const open = Boolean(product);

  return (
    <>
      <div
        className={`fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-50 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />
      <aside
        className={`fixed top-0 right-0 bottom-0 w-full sm:w-[460px] bg-surface z-50 shadow-2xl transition-transform duration-300 flex flex-col justify-between ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="p-space-lg border-b border-surface-container flex items-center justify-between bg-surface-container-lowest">
          <div>
            <span className="font-label-caps text-label-caps uppercase text-tertiary tracking-widest block">1-Bosqichli Tezkor Harid</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">Buyurtmani Rasmiylashtirish</h3>
          </div>
          <button
            className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant transition-colors"
            type="button"
            onClick={onClose}
            aria-label="Yopish"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form className="p-space-lg flex-grow overflow-y-auto space-y-space-lg" onSubmit={submit}>
          {product ? (
            <div className="p-space-md bg-surface-container-lowest rounded-sm shadow-sm flex items-center gap-space-md">
              <div className="w-16 h-20 bg-surface-container-low rounded-sm flex items-center justify-center overflow-hidden shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={product.name} className="w-full h-full object-contain media-blend" src={product.image} />
              </div>
              <div className="flex-grow">
                <h4 className="font-headline-sm text-headline-sm text-on-surface text-[18px] leading-tight">{product.name}</h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant">{product.family}</p>
                <div className="flex items-center gap-space-sm mt-1">
                  <span className="font-label-sm text-label-sm bg-surface-container px-2 py-0.5 rounded-sm text-on-surface-variant">{volume?.ml}ml</span>
                  <span className="font-label-md text-label-md text-tertiary font-medium">{priceUzs(volume?.price ?? 0)}</span>
                </div>
              </div>
            </div>
          ) : null}

          {product ? (
            <div className="grid grid-cols-2 gap-space-sm">
              {product.volumes.map((v) => (
                <button
                  key={v.ml}
                  type="button"
                  onClick={() => setMl(v.ml)}
                  className={`p-space-sm rounded-sm text-left transition-all ${
                    v.ml === ml ? "bg-secondary-container/50 outline outline-1 outline-primary" : "bg-surface-container-lowest hover:bg-surface-container"
                  }`}
                >
                  <span className="block font-label-md text-label-md text-on-surface">{v.ml} ml</span>
                  <span className="block font-label-sm text-label-sm text-on-surface-variant">{priceUzs(v.price)}</span>
                </button>
              ))}
            </div>
          ) : null}

          <div className="space-y-space-sm">
            <label className="font-label-caps text-label-caps uppercase text-on-surface-variant tracking-wider block">Aloqa Ma&apos;lumotlari</label>
            <input
              className="w-full px-space-md py-3 bg-surface-container-lowest text-on-surface text-body-md rounded-sm placeholder:text-on-surface-variant/40 focus:outline-none"
              placeholder="Ismingiz va familiyangiz"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={3}
            />
            <input
              className="w-full px-space-md py-3 bg-surface-container-lowest text-on-surface text-body-md rounded-sm placeholder:text-on-surface-variant/40 focus:outline-none"
              placeholder="+998 90 123 45 67"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <div className="grid grid-cols-2 gap-space-sm">
              <select
                aria-label="Viloyat"
                className="w-full px-space-md py-3 bg-surface-container-lowest text-on-surface text-body-md rounded-sm focus:outline-none"
                value={region}
                onChange={(e) => {
                  const next = e.target.value;
                  setRegion(next);
                  setDistrict(citiesForRegion(next)[0] ?? "");
                }}
                required
              >
                {groups.map((g) => (
                  <option key={g.name} value={g.name}>
                    {g.name}
                  </option>
                ))}
              </select>
              <select
                aria-label="Tuman yoki shahar"
                className="w-full px-space-md py-3 bg-surface-container-lowest text-on-surface text-body-md rounded-sm focus:outline-none"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                required
              >
                {citiesForRegion(region).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <input
              className="w-full px-space-md py-3 bg-surface-container-lowest text-on-surface text-body-md rounded-sm placeholder:text-on-surface-variant/40 focus:outline-none"
              placeholder="Aniq manzil: ko'cha, uy, xonadon"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              minLength={5}
            />
            <input
              className="w-full px-space-md py-3 bg-surface-container-lowest text-on-surface text-body-md rounded-sm placeholder:text-on-surface-variant/40 focus:outline-none"
              placeholder="Izoh (ixtiyoriy)"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div className="space-y-space-xs">
            <label className="font-label-caps text-label-caps uppercase text-on-surface-variant tracking-wider block">Miqdor</label>
            <div className="flex items-center gap-space-md">
              <button type="button" className="w-9 h-9 rounded-sm bg-surface-container-lowest text-on-surface" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                −
              </button>
              <span className="font-label-md text-label-md w-8 text-center">{qty}</span>
              <button type="button" className="w-9 h-9 rounded-sm bg-surface-container-lowest text-on-surface" onClick={() => setQty((q) => q + 1)}>
                +
              </button>
            </div>
          </div>

          {error ? <p className="font-body-sm text-body-sm text-error">{error}</p> : null}

          <div className="pt-space-md border-t border-surface-container flex items-center justify-between">
            <div>
              <span className="font-label-caps text-label-caps text-on-surface-variant uppercase block">Jami</span>
              <span className="font-headline-sm text-headline-sm text-tertiary">{priceUzs(total)}</span>
            </div>
            <button
              type="submit"
              disabled={busy || !product}
              className="px-space-lg py-3 bg-primary text-on-primary hover:bg-secondary transition-colors font-label-md text-label-md uppercase tracking-widest rounded-sm disabled:opacity-60"
            >
              {busy ? "Yuborilmoqda…" : "Buyurtmani yuborish"}
            </button>
          </div>
        </form>
      </aside>
    </>
  );
}
