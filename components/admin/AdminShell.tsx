"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useRealtime } from "@/components/admin/useRealtime";
import { useSiteSettings } from "@/lib/settings-context";

const MENU = [
  { key: "dashboard", href: "/atelier", icon: "dashboard", label: "Boshqaruv Paneli" },
  { key: "catalog", href: "/atelier/katalog", icon: "sanitizer", label: "Atirlar Katalogi" },
  { key: "orders", href: "/atelier/buyurtmalar", icon: "shopping_bag", label: "Buyurtmalar & CRM" },
  { key: "customers", href: "/atelier/mijozlar", icon: "group", label: "Mijozlar" },
  { key: "reports", href: "/atelier#reports", icon: "monitoring", label: "Tahlil & Hisobotlar" },
  { key: "settings", href: "/atelier/sozlamalar", icon: "tune", label: "Aloqa & Sozlamalar" },
];

export default function AdminShell({
  active,
  query,
  onQuery,
  action,
  children,
}: {
  active: string;
  query?: string;
  onQuery?: (value: string) => void;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { settings, demoMode } = useSiteSettings();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [catalogTotal, setCatalogTotal] = useState<number | null>(null);
  const [unread, setUnread] = useState(0);
  const [search, setSearch] = useState(query ?? "");

  useEffect(() => {
    setSearch(query ?? "");
  }, [query]);

  useEffect(() => {
    fetch("/api/products?limit=1&status=faol")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setCatalogTotal(data?.total ?? 0))
      .catch(() => undefined);
  }, []);

  const loadUnread = useCallback(() => {
    fetch("/api/admin/notifications", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setUnread(typeof data?.count === "number" ? data.count : 0))
      .catch(() => undefined);
  }, []);

  const markRead = useCallback(async () => {
    setUnread(0);
    await fetch("/api/admin/notifications", { method: "POST" }).catch(() => undefined);
  }, []);

  useEffect(() => {
    loadUnread();
    // Zaxira: real vaqt ulanishi uzilganda ham badge yangilanadi.
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") loadUnread();
    }, 60_000);
    return () => clearInterval(timer);
  }, [loadUnread]);

  // Buyurtmalar ro'yxati ochildi — bildirishnomalar o'qilgan hisoblanadi.
  useEffect(() => {
    if (pathname.startsWith("/atelier/buyurtmalar")) void markRead();
  }, [pathname, markRead]);

  useRealtime(loadUnread);

  async function logout() {
    await fetch("/api/auth/account/logout", { method: "POST" });
    router.replace("/kirish?next=/atelier");
    router.refresh();
  }

  return (
    <div className="bg-surface min-h-screen">
      {menuOpen ? (
        <button
          aria-label="Menyuni yopish"
          className="fixed inset-0 bg-on-surface/30 z-40 lg:hidden"
          onClick={() => setMenuOpen(false)}
          type="button"
        />
      ) : null}
      <aside
        className={`fixed left-0 top-0 h-full w-72 bg-surface-container-low z-50 flex flex-col justify-between overflow-y-auto shadow-[0_1px_8px_rgba(0,0,0,0.04)] transition-transform duration-200 lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col">
          <Link href="/atelier" onClick={() => setMenuOpen(false)} className="h-20 flex items-center px-space-lg bg-surface-container-lowest" aria-label={settings.shopName}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={settings.shopName} className="h-10 w-auto object-contain" src={settings.logoUrl} />
          </Link>
          <div className="px-space-md pt-space-lg">
            <div className="px-space-sm pb-space-xs font-label-caps text-label-caps uppercase text-outline tracking-wider">Boshqaruv menyusi</div>
            <nav className="space-y-1">
              {MENU.map((item) => {
                const isActive = item.key === active;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={
                      isActive
                        ? "flex items-center justify-between px-space-md py-space-sm rounded transition-colors bg-secondary-container text-on-secondary-container font-medium shadow-[0_1px_4px_rgba(0,0,0,0.02)]"
                        : "flex items-center justify-between px-space-md py-space-sm rounded text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-high hover:text-on-surface transition-colors"
                    }
                  >
                    <div className="flex items-center">
                      <span className="material-symbols-outlined mr-3 text-lg">{item.icon}</span>
                      {item.label}
                    </div>
                    {item.key === "catalog" && catalogTotal !== null ? (
                      <span className="font-label-sm text-label-sm bg-surface-container-highest text-on-surface-variant px-1.5 py-0.5 rounded-full">{catalogTotal}</span>
                    ) : null}
                    {item.key === "orders" && unread > 0 ? (
                      <span className="font-label-sm text-label-sm bg-error text-on-error px-1.5 py-0.5 rounded-full min-w-5 text-center">{unread}</span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
        <div className="p-space-md bg-surface-container">
          <div className="p-space-sm bg-surface-container-lowest rounded shadow-[0_1px_4px_rgba(0,0,0,0.03)] flex items-center justify-between">
            <div>
              <span className="font-label-sm text-label-sm text-outline block uppercase tracking-wider">Zaxira holati</span>
              <span className="font-label-md text-label-md text-on-surface font-semibold block">Faol katalog</span>
            </div>
            <span className="material-symbols-outlined text-tertiary">verified</span>
          </div>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="fixed top-0 left-0 lg:left-72 right-0 h-20 bg-surface/85 backdrop-blur-xl z-30 shadow-[0_1px_8px_rgba(0,0,0,0.03)]">
          <div className="h-20 w-full px-space-md sm:px-space-lg flex items-center justify-between gap-space-md">
            <button
              aria-label="Boshqaruv menyusi"
              className="lg:hidden w-9 h-9 shrink-0 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-container-high transition-colors"
              onClick={() => setMenuOpen(true)}
              type="button"
            >
              <span className="material-symbols-outlined text-xl">menu</span>
            </button>
            <div className="flex-1 max-w-md relative hidden md:block">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg">search</span>
              <input
                className="w-full pl-10 pr-4 py-2 bg-surface-container-lowest font-body-sm text-body-sm text-on-surface placeholder:text-outline/70 rounded border-0 outline-none focus:ring-1 focus:ring-secondary transition-all shadow-[0_1px_4px_rgba(0,0,0,0.02)]"
                placeholder="Flakon nomi, partiya raqami yoki xushbo'ylik bo'yicha izlash..."
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  onQuery?.(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    router.push(`/atelier/katalog?q=${encodeURIComponent(search.trim())}`);
                  }
                }}
              />
            </div>
            <div className="flex items-center gap-space-sm sm:gap-space-md shrink-0">
              {action}
              <div className="relative flex items-center">
                <Link
                  className="w-9 h-9 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
                  href="/atelier/buyurtmalar"
                  onClick={() => void markRead()}
                  aria-label={unread > 0 ? `Bildirishnomalar: ${unread} ta yangi` : "Bildirishnomalar"}
                  title={unread > 0 ? `${unread} ta yangi buyurtma` : "Yangi bildirishnoma yo'q"}
                >
                  <span className="material-symbols-outlined text-xl">notifications</span>
                </Link>
                {unread > 0 ? (
                  <span className="pointer-events-none absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-error text-on-error text-[10px] font-semibold flex items-center justify-center ring-2 ring-surface">
                    {unread > 99 ? "99+" : unread}
                  </span>
                ) : null}
              </div>
              <div className="h-6 w-px bg-outline-variant/60" />
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
                </div>
                <div className="hidden xl:block text-left">
                  <span className="font-label-md text-label-md font-medium text-on-surface block leading-tight">Atelier Admin</span>
                  <span className="font-label-sm text-label-sm text-outline block leading-tight">Bosh Kurator</span>
                </div>
                <button
                  aria-label="Tizimdan chiqish"
                  className="ml-1 w-8 h-8 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-container-high hover:text-error transition-colors"
                  onClick={logout}
                  title="Chiqish"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[19px]">logout</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="relative pt-20 w-full px-space-md sm:px-space-lg bg-surface min-h-screen pb-space-xl">
          <div className="flex flex-col w-full">
            {demoMode ? (
              <div className="mt-space-md rounded border border-tertiary/30 bg-secondary-container/60 px-space-md py-2 font-label-sm text-label-sm text-on-secondary-container">
                Demo rejimi: faqat ko&apos;rish. Katalog, buyurtmalar va sozlamalarni o&apos;zgartirish o&apos;chirilgan.
              </div>
            ) : null}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
