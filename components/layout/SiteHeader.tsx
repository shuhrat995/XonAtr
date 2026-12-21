"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { useSiteSettings } from "@/lib/settings-context";


const NAV = [
  { href: "/", label: "Katalog" },
  { href: "/kolleksiyalar", label: "Kolleksiyalar" },
  { href: "/#biz-haqimizda", label: "Biz haqimizda" },
];

type HeaderUser = { name?: string; role?: string };

export default function SiteHeader() {
  const pathname = usePathname();
  const { count } = useCart();
  const { settings } = useSiteSettings();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Sessiya holatiga qarab menyuda "Kirish" yoki "Profil" ko'rinadi.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/account/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: HeaderUser | null } | null) => {
        if (cancelled) return;
        setUser(data?.user ?? null);
        setAuthReady(true);
      })
      .catch(() => {
        if (!cancelled) setAuthReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const nav = authReady
    ? [...NAV, user ? { href: "/profil", label: "Profil" } : { href: "/kirish", label: "Kirish" }]
    : NAV;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#F5F1E8]/90 backdrop-blur-md border-b border-[#C6A15B]/20">
      <div className="h-20 max-w-7xl mx-auto px-margin md:px-margin-desktop flex items-center justify-between gap-gutter">
        <Link className="flex items-center" href="/" aria-label={settings.shopName}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt={settings.shopName} className="h-11 w-auto object-contain" src={settings.logoUrl} />
        </Link>
        <nav className="hidden lg:flex items-center gap-space-lg">
          {nav.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href.split("?")[0]) && item.href !== "/";
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "transition-colors py-space-xs tracking-wider uppercase text-primary font-medium border-b border-primary"
                    : "font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-colors py-space-xs tracking-wider uppercase"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-space-sm sm:gap-space-md">
          <button
            aria-expanded={menuOpen}
            aria-label="Menyu"
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded text-on-surface-variant hover:bg-secondary-container/40 transition-colors"
            onClick={() => setMenuOpen((current) => !current)}
            type="button"
          >
            <span className="material-symbols-outlined text-[22px]">{menuOpen ? "close" : "menu"}</span>
          </button>
          <Link
            aria-label="Search"
            href="/#katalog-section"
            className="text-on-surface-variant hover:text-on-surface transition-colors flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">search</span>
          </Link>
          <div className="hidden sm:flex items-center gap-space-md">
            <Link
              aria-label="Savat"
              href="/buyurtma"
              className="flex items-center gap-space-xs bg-primary text-on-primary hover:bg-secondary transition-colors px-space-md py-space-sm rounded-lg"
            >
              <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
              <span className="font-label-sm text-label-sm tracking-widest uppercase hidden md:inline">Savat</span>
              <span className="bg-secondary-container text-on-secondary-container font-label-caps text-label-caps px-1.5 py-0.5 rounded-full">{count}</span>
            </Link>
            <Link href="/profil" className="w-8 h-8 rounded-full bg-primary flex items-center justify-center" aria-label="Profil va buyurtmalar">
              <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
            </Link>
          </div>
        </div>
      </div>
      {menuOpen ? (
        <nav className="lg:hidden absolute top-full left-0 right-0 bg-[#F5F1E8] border-b border-[#C6A15B]/25 shadow-lg px-margin py-space-md space-y-1">
          {nav.map((item) => (
            <Link
              key={item.label}
              className="block px-space-sm py-space-sm font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-primary hover:bg-secondary-container/30 rounded transition-colors"
              href={item.href}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link
            className="block px-space-sm py-space-sm font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:text-primary hover:bg-secondary-container/30 rounded transition-colors"
            href="/buyurtma"
            onClick={() => setMenuOpen(false)}
          >
            Savat va buyurtma
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
