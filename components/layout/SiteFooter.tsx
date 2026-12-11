"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SiteSettings } from "@/lib/types";

const DEFAULT_SETTINGS: SiteSettings = {
  phone: "+998 71 200 00 00",
  email: "concierge@xonatir.uz",
  address: "Xorazm viloyati, Urganch shahri, Al-Xorazmiy ko'chasi 21",
  hours: "Dushanba–Shanba, 09:00–20:00",
  telegram: "@xonatir",
  instagram: "@xonatir.parfum",
};

export default function SiteFooter() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: SiteSettings) => setSettings((current) => ({ ...current, ...data })))
      .catch(() => undefined);
  }, []);

  const year = new Date().getFullYear();
  const telHref = `tel:${settings.phone.replace(/[^\d+]/g, "")}`;
  const socialHref = (value: string, base: string) => {
    const trimmed = value.trim();
    if (!trimmed) return "";
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `${base}/${trimmed.replace(/^@/, "")}`;
  };
  const telegramHref = socialHref(settings.telegram, "https://t.me");
  const instagramHref = socialHref(settings.instagram, "https://instagram.com");

  return (
    <footer className="w-full bg-[#F5F1E8] border-t border-[#C6A15B]/30">
      <div className="max-w-7xl mx-auto px-margin md:px-margin-desktop py-space-xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter-desktop mb-space-xl">
          <div className="space-y-space-md md:col-span-1">
            <div className="flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="XonAtir Parfum" className="h-11 w-auto object-contain" src="/images/logo.png" />
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Nafis sharqona falsafa va zamonaviy frantsuz parfyumeriya san&apos;ati uyg&apos;unlashgan xushbo&apos;y iforlar maskani.
            </p>
          </div>
          <div className="space-y-space-sm">
            <h3 className="font-label-caps text-label-caps uppercase tracking-widest text-primary">Manozaralar</h3>
            <ul className="space-y-space-xs font-body-sm text-body-sm text-on-surface-variant">
              <li>
                <Link className="hover:text-primary transition-colors" href="/?family=oud">
                  Sharqona &amp; Oud
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary transition-colors" href="/?family=floral">
                  Gulli &amp; Sitrus
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary transition-colors" href="/kolleksiyalar">
                  Barcha kolleksiyalar
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-space-sm">
            <h3 className="font-label-caps text-label-caps uppercase tracking-widest text-primary">Parfyum Parvarishi</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              Ifor sifatini saqlash uchun flakonni bevosita quyosh nurlaridan xoli, salqin va qorong&apos;u haroratda, asl qutisida saqlang.
            </p>
          </div>
          <div className="space-y-space-sm">
            <h3 className="font-label-caps text-label-caps uppercase tracking-widest text-primary">Aloqa &amp; Manzil</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{settings.address}</p>
            <a className="font-body-sm text-body-sm text-on-surface-variant block hover:text-primary transition-colors" href={telHref}>
              {settings.phone}
            </a>
            <a className="font-body-sm text-body-sm text-on-surface-variant block hover:text-primary transition-colors" href={`mailto:${settings.email}`}>
              {settings.email}
            </a>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{settings.hours}</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">Dastafka: do&apos;kon egasi shaxsan o&apos;zi yoki taksi orqali yetkazib beradi.</p>
            <div className="flex items-center gap-space-md font-label-sm text-label-sm text-on-surface-variant">
              {telegramHref ? (
                <a className="hover:text-primary transition-colors" href={telegramHref} target="_blank" rel="noreferrer">
                  Telegram
                </a>
              ) : null}
              {instagramHref ? (
                <a className="hover:text-primary transition-colors" href={instagramHref} target="_blank" rel="noreferrer">
                  Instagram
                </a>
              ) : null}
            </div>
          </div>
        </div>
        <div className="border-t border-[#C6A15B]/20 pt-space-lg flex flex-col sm:flex-row items-center justify-between gap-space-md">
          <p className="font-label-sm text-label-sm text-on-surface-variant">© {year} XonAtir Atelyesi. Barcha huquqlar himoyalangan.</p>
          <div className="flex flex-wrap items-center gap-space-lg font-label-sm text-label-sm text-on-surface-variant">
            <Link className="hover:text-primary transition-colors" href="/maxfiylik">
              Maxfiylik siyosati
            </Link>
            <span aria-hidden="true" className="text-[#C6A15B]/40">|</span>
            <Link className="hover:text-primary transition-colors" href="/oferta">
              Ommaviy oferta
            </Link>
            <span aria-hidden="true" className="text-[#C6A15B]/40">|</span>
            <Link className="hover:text-primary transition-colors" href="/shartlar">
              Xizmat ko&apos;rsatish shartlari
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
