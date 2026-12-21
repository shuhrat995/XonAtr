"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import AccountPanel from "@/components/shop/AccountPanel";
import { readProfile, saveProfile, saveProfileRemote } from "@/lib/profile";
import { citiesForRegion, regionGroups } from "@/lib/regions";
import { useSiteSettings } from "@/lib/settings-context";

export default function ProfileScreen() {
  const { settings } = useSiteSettings();
  const groups = regionGroups(settings.regions);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998");
  const [region, setRegion] = useState(groups[0]?.name ?? "");
  const [district, setDistrict] = useState(groups[0]?.cities[0] ?? "");
  const [street, setStreet] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);
  const [synced, setSynced] = useState<boolean | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const profile = readProfile();
    if (profile) {
      if (profile.name) setName(profile.name);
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
    }
    setLoaded(true);
  }, [settings.regions]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaved(false);
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 9) {
      setError("Telefon raqamini to'liq kiriting. Masalan: +998 90 123 45 67");
      return;
    }
    if (!street.trim()) {
      setError("Ko'cha, uy va xonadon raqamini kiriting.");
      return;
    }
    const next = { name: name.trim(), phone: phone.trim(), region, district, street: street.trim() };
    saveProfile(next);
    setError("");
    setSaved(true);
    setSynced(null);
    void saveProfileRemote({ ...next, source: "Profil sahifasi" }).then(setSynced);
  }

  return (
    <>
      <SiteHeader />
      <main className="w-full pt-20 bg-surface min-h-screen">
        <section className="max-w-4xl mx-auto px-margin md:px-margin-desktop py-space-lg lg:py-space-xl">
          <div className="border-b border-outline-variant/30 pb-space-md">
            <span className="font-label-caps text-label-caps uppercase tracking-widest text-primary">Shaxsiy Kabinet</span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface font-normal">Mening Profilim</h1>
          </div>

          <div className="mt-space-lg">
            <AccountPanel />
          </div>

          <div className="mt-space-lg grid grid-cols-1 md:grid-cols-[200px_1fr] gap-gutter-desktop items-start">
            <aside className="bg-surface-container-lowest rounded-lg p-space-lg shadow-sm text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[36px]">person</span>
              </div>
              <p className="font-title-editorial text-title-editorial text-on-surface mt-space-sm">Xaridor profili</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-relaxed">
                Ma&apos;lumotlaringiz saqlanadi va buyurtma sahifasida avtomatik to&apos;ldiriladi.
              </p>
            </aside>

            <form className="bg-surface-container-lowest rounded-lg p-space-lg shadow-sm space-y-space-md" onSubmit={submit}>
              <div>
                <label className="block font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant" htmlFor="profile-name">
                  Ism-familiya
                </label>
                <input
                  autoComplete="name"
                  className="w-full bg-surface-container-low text-on-surface px-space-md py-3 rounded-DEFAULT font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest transition-all placeholder:text-on-surface-variant/40"
                  id="profile-name"
                  placeholder="Masalan: Jamshid Mahmudov"
                  type="text"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setSaved(false);
                  }}
                />
              </div>

              <div>
                <label className="block font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant" htmlFor="profile-phone">
                  Telefon raqami *
                </label>
                <input
                  autoComplete="tel"
                  className="w-full bg-surface-container-low text-on-surface px-space-md py-3 rounded-DEFAULT font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest transition-all placeholder:text-on-surface-variant/40"
                  id="profile-phone"
                  placeholder="+998 90 123 45 67"
                  required
                  type="tel"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    setSaved(false);
                  }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                <div>
                  <label className="block font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant" htmlFor="profile-region">
                    Viloyat *
                  </label>
                  <select
                    className="w-full bg-surface-container-low text-on-surface px-space-md py-3 rounded-DEFAULT font-body-md text-body-md focus:outline-none"
                    id="profile-region"
                    value={region}
                    onChange={(event) => {
                      const next = event.target.value;
                      setRegion(next);
                      setDistrict(citiesForRegion(next)[0] ?? "");
                      setSaved(false);
                    }}
                  >
                    {groups.map((group) => (
                      <option key={group.name} value={group.name}>
                        {group.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant" htmlFor="profile-district">
                    Tuman / Shahar *
                  </label>
                  <select
                    className="w-full bg-surface-container-low text-on-surface px-space-md py-3 rounded-DEFAULT font-body-md text-body-md focus:outline-none"
                    id="profile-district"
                    value={district}
                    onChange={(event) => {
                      setDistrict(event.target.value);
                      setSaved(false);
                    }}
                  >
                    {citiesForRegion(region).map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant" htmlFor="profile-street">
                  Aniq manzil *
                </label>
                <input
                  autoComplete="street-address"
                  className="w-full bg-surface-container-low text-on-surface px-space-md py-3 rounded-DEFAULT font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest transition-all placeholder:text-on-surface-variant/40"
                  id="profile-street"
                  placeholder="Aniq manzil yozilishi shart — ko'cha, uy, xonadon"
                  required
                  type="text"
                  value={street}
                  onChange={(event) => {
                    setStreet(event.target.value);
                    setSaved(false);
                  }}
                />
              </div>

              {error ? <p className="font-body-sm text-body-sm text-error">{error}</p> : null}
              {saved ? (
                <p className="font-body-sm text-body-sm text-secondary" role="status">
                  {synced
                    ? "Profil saqlandi va admin panelga yuborildi. Buyurtma sahifasida avtomatik to'ldiriladi."
                    : "Profil ushbu qurilmada saqlandi. Admin panelda ko'rinishi uchun hisobingizga kirgan holda saqlang."}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-space-sm pt-space-xs">
                <button
                  className="px-space-lg py-3 bg-primary text-on-primary hover:bg-secondary transition-colors font-label-md text-label-md uppercase tracking-wider rounded-sm disabled:opacity-60"
                  type="submit"
                  disabled={!loaded}
                >
                  Profilni saqlash
                </button>
                <Link
                  className="px-space-lg py-3 bg-surface-container text-on-surface hover:bg-secondary-container transition-colors font-label-md text-label-md uppercase tracking-wider rounded-sm"
                  href="/buyurtma"
                >
                  Savatga o&apos;tish
                </Link>
              </div>
            </form>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
