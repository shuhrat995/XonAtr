"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { useRealtime } from "@/components/admin/useRealtime";
import { compactUzs, priceUzs, shortDate } from "@/lib/format";
import { useSiteSettings } from "@/lib/settings-context";
import type { StatsResponse } from "@/lib/types";

const MONTHS = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];

function formatToday() {
  const now = new Date();
  return `${now.getDate()}-${MONTHS[now.getMonth()]}, ${now.getFullYear()}`;
}

function csvCell(value: unknown) {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

const STATUS_LABEL: Record<string, string> = {
  yangi: "Yangi",
  tasdiqlangan: "Tasdiqlangan",
  yetkazilmoqda: "Yetkazilmoqda",
  yakunlangan: "Yakunlangan",
  bekor: "Bekor qilingan",
};

export default function AdminDashboard() {
  const { settings } = useSiteSettings();
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [error, setError] = useState("");

  function exportReport() {
    if (!stats) return;
    const rows: (string | number | null)[][] = [
      [`${settings.shopName} — hisobot`, new Date().toLocaleString("uz-UZ")],
      [],
      ["Ko'rsatkich", "Qiymat"],
      ["Jami nomenklatura", stats.products.total],
      ["Faol flakonlar", stats.products.active],
      ["Kritik qoldiq", stats.products.critical],
      ["Ombor zaxirasi (dona)", stats.products.totalStock],
      ["Bugungi tushum (UZS)", stats.revenue.today],
      ["Bugungi buyurtmalar", stats.revenue.todayOrders],
      ["Umumiy tushum (UZS)", stats.revenue.total],
      ["O'rtacha chek (UZS)", stats.revenue.avgCheck],
      ["Tasdiqlangan buyurtmalar soni", stats.revenue.orders],
      ["Ombor tannarxi (UZS)", stats.inventory.costValue],
      ["Chakana qiymat (UZS)", stats.inventory.retailValue],
      ["Potensial foyda (UZS)", stats.inventory.potentialProfit],
      ["Bekor qilingan buyurtmalar", stats.canceled],
      [],
      ["So'nggi 7 kun", "Buyurtmalar", "Tushum (UZS)"],
      ...stats.daily.map((day) => [day.date, day.orders, day.revenue]),
      [],
      ["Toifa", "Flakonlar", "Ulush %"],
      ...stats.families.map((f) => [f.name, f.count, f.share]),
      [],
      ["Top sotuvchilar", "Hajm (ml)", "Sotilgan", "Daromad (UZS)"],
      ...stats.topSellers.map((s) => [s.name, s.ml, s.sold, s.revenue]),
      [],
      ["Kritik qoldiq", "SKU", "Qoldiq"],
      ...stats.lowStock.map((p) => [p.name, p.sku, p.stock]),
    ];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `atelier-hisobot-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const load = useCallback(() => {
    setError("");
    fetch("/api/stats")
      .then(async (r) => {
        if (r.status === 401) {
          window.location.href = "/atelier/login";
          throw new Error("Sessiya tugagan");
        }
        if (!r.ok) throw new Error("Statistika yuklanmadi");
        return r.json() as Promise<StatsResponse>;
      })
      .then((data) => {
        if (!data || !data.products || !data.revenue) throw new Error("Statistika formati noto'g'ri");
        setStats(data);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Statistika yuklanmadi"));
  }, []);

  useRealtime(load);

  useEffect(() => {
    load();
    // Zaxira polling: real vaqt ulanishi uzilsa ham yangilanadi.
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, 60_000);
    return () => clearInterval(timer);
  }, [load]);

  const [todayLabel, setTodayLabel] = useState("");
  useEffect(() => setTodayLabel(formatToday()), []);

  const maxDailyRevenue = Math.max(0, ...(stats?.daily ?? []).map((day) => day.revenue));

  return (
    <AdminShell
      active="dashboard"
      action={
        <Link
          href="/atelier/katalog?new=1"
          className="flex shrink-0 items-center gap-2 whitespace-nowrap px-space-sm sm:px-space-md py-2 bg-primary text-on-primary font-label-md text-label-md rounded hover:bg-secondary transition-colors shadow-[0_2px_6px_rgba(98,92,74,0.15)]"
        >
          <span className="material-symbols-outlined text-base">add</span>
          <span>Yangi Atir Qo&apos;shish</span>
        </Link>
      }
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md mb-space-lg">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-label-caps text-label-caps uppercase text-tertiary">{settings.shopName} • Bosh Boshqaruv</span>
            <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
            <span className="font-label-caps text-label-caps uppercase text-outline">Haqiqiy Vaqt Tahlili</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">Boshqaruv Paneli</h1>
        </div>
        <div className="flex flex-wrap items-center gap-space-sm self-start lg:self-auto">
          <div className="bg-surface-container-lowest px-space-md py-space-xs rounded flex items-center gap-2 whitespace-nowrap shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
            <span className="material-symbols-outlined text-outline text-base">calendar_today</span>
            <span className="font-label-md text-label-md text-on-surface">
              {todayLabel ? `Bugun, ${todayLabel}` : "Bugun"}
            </span>
          </div>
          <button
            onClick={exportReport}
            className="shrink-0 whitespace-nowrap bg-surface-container-high px-space-md py-space-xs rounded font-label-md text-label-md text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container transition-colors flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-base">file_download</span>
            <span>Eksport (CSV)</span>
          </button>
          <button
            onClick={load}
            className="shrink-0 whitespace-nowrap bg-primary text-on-primary px-space-md py-space-xs rounded font-label-md text-label-md hover:bg-secondary transition-colors flex items-center gap-1.5 shadow-[0_2px_8px_rgba(98,92,74,0.18)]"
          >
            <span className="material-symbols-outlined text-base">refresh</span>
            <span>Sinxronlash</span>
          </button>
        </div>
      </div>

      {error ? <p className="mb-space-md font-body-sm text-body-sm text-error">{error}</p> : null}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-space-md mb-space-lg">
        {[
          {
            label: "Jami Nomenklatura",
            icon: "science",
            value: stats?.products.total ?? "…",
            unit: "faol flakon",
            note: `${stats?.products.active ?? 0} ta faol · ${stats?.products.totalStock ?? 0} dona zaxirada`,
          },
          {
            label: "Bugungi Tushum",
            icon: "payments",
            value: stats ? priceUzs(stats.revenue.today) : "…",
            unit: `${stats?.revenue.todayOrders ?? 0} buyurtma`,
            note: `Umumiy: ${stats ? priceUzs(stats.revenue.total) : "…"}`,
          },
          {
            label: "O'rtacha Chek",
            icon: "receipt_long",
            value: stats ? priceUzs(stats.revenue.avgCheck) : "…",
            unit: "hisobga",
            note: "Tasdiqlangan buyurtmalar bo'yicha",
          },
          {
            label: "Kritik Qoldiq",
            icon: "warning",
            value: stats?.products.critical ?? "…",
            unit: "ta flakon <10 dona",
            note: "Ombor to'ldirishni talab qiladi",
          },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-surface-container-lowest p-space-lg rounded shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between relative overflow-hidden group"
          >
            <div className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-secondary-container/40 pointer-events-none transition-transform duration-500 group-hover:scale-125" />
            <div className="flex items-center justify-between mb-space-md">
              <span className="font-label-caps text-label-caps uppercase text-outline">{card.label}</span>
              <div className="w-8 h-8 rounded bg-surface-container flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-lg">{card.icon}</span>
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="font-display-hero text-headline-lg text-on-surface">{card.value}</span>
              </div>
              <span className="font-label-sm text-label-sm text-outline block">{card.unit}</span>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">{card.note}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-space-md mb-space-lg">
        <div className="xl:col-span-2 bg-surface-container-lowest p-space-lg rounded shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-space-md">
            <div>
              <span className="font-label-caps text-label-caps uppercase text-outline">So&apos;nggi 7 kun</span>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">Kunlik Savdo Dinamikasi</h2>
            </div>
            <span className="font-label-sm text-label-sm bg-secondary-container px-2 py-1 rounded text-on-secondary-container self-start sm:self-auto">
              Jami: {stats ? priceUzs(stats.daily.reduce((sum, day) => sum + day.revenue, 0)) : "…"}
            </span>
          </div>
          <div className="flex items-end gap-2 sm:gap-3">
            {(stats?.daily ?? []).map((day) => {
              const height = maxDailyRevenue > 0 ? Math.max(4, Math.round((day.revenue / maxDailyRevenue) * 100)) : 4;
              return (
                <div key={day.date} className="flex-1 min-w-0 flex flex-col items-center gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant whitespace-nowrap">{day.orders} ta</span>
                  <div className="w-full h-32 flex items-end" title={`${day.date}: ${priceUzs(day.revenue)} · ${day.orders} buyurtma`}>
                    <div
                      className="w-full max-w-10 mx-auto rounded-t bg-secondary-fixed-dim hover:bg-primary transition-colors"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                  <span className="font-label-sm text-label-sm text-outline">{day.label}</span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant/70 whitespace-nowrap">{compactUzs(day.revenue)}</span>
                </div>
              );
            })}
            {!stats ? <p className="font-body-sm text-body-sm text-on-surface-variant py-space-md">Yuklanmoqda…</p> : null}
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-lg rounded shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
          <span className="font-label-caps text-label-caps uppercase text-outline">Moliyaviy Ko&apos;rsatkichlar</span>
          <h2 className="font-headline-sm text-headline-sm text-on-surface mb-space-md">Ombor Qiymati</h2>
          <div className="space-y-space-xs">
            {[
              { label: "Ombor tannarxi", value: stats?.inventory.costValue, icon: "inventory_2" },
              { label: "Chakana qiymat", value: stats?.inventory.retailValue, icon: "sell" },
              { label: "Potensial foyda", value: stats?.inventory.potentialProfit, icon: "trending_up" },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-space-sm py-2 border-b border-surface-container last:border-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="material-symbols-outlined text-base text-outline">{row.icon}</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant truncate">{row.label}</span>
                </div>
                <span className="font-label-md text-label-md text-on-surface font-semibold whitespace-nowrap">
                  {row.value === undefined ? "…" : priceUzs(row.value)}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between gap-space-sm py-2 pt-space-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-error">cancel</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">Bekor qilingan buyurtmalar</span>
              </div>
              <span className="font-label-md text-label-md text-error font-semibold">{stats?.canceled ?? "…"} ta</span>
            </div>
          </div>
          <Link
            href="/atelier/buyurtmalar?status=bekor"
            className="mt-space-sm inline-flex items-center gap-1 font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            Bekor qilinganlarni ko&apos;rish
          </Link>
        </div>
      </div>

      <div id="reports" className="bg-surface-container-lowest p-space-lg rounded shadow-[0_2px_12px_rgba(0,0,0,0.03)] mb-space-lg">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-space-md">
          <div>
            <span className="font-label-caps text-label-caps uppercase text-outline">
              {stats?.products.total ?? 0} ATIRLAR KATALOGI HOLATI
            </span>
            <h2 className="font-headline-sm text-headline-sm text-on-surface">Bo&apos;limlar va Xushbo&apos;ylik Oqimlari Kesimi</h2>
          </div>
          <div className="flex items-center gap-2 mt-2 sm:mt-0">
            <span className="font-label-sm text-label-sm bg-surface-container px-2 py-1 rounded text-on-surface-variant">
              Jami: {stats?.families.length ?? 0} ta toifa
            </span>
            <span className="font-label-sm text-label-sm bg-secondary-container px-2 py-1 rounded text-on-secondary-container">
              {stats?.products.totalStock ?? 0} dona zaxira
            </span>
          </div>
        </div>
        <div className="w-full h-3 rounded-full overflow-hidden flex mb-space-md">
          {(stats?.families ?? []).map((f, i) => (
            <div
              key={f.key}
              className={["bg-primary", "bg-secondary", "bg-tertiary", "bg-secondary-fixed-dim", "bg-outline-variant"][i % 5]}
              style={{ width: `${(f.count / (stats?.products.total || 1)) * 100}%` }}
              title={`${f.name}: ${f.count}`}
            />
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-space-sm">
          {(stats?.families ?? []).map((f) => (
            <Link
              key={f.key}
              href={`/atelier/katalog?family=${f.key}`}
              className="p-space-sm bg-surface-container-low rounded hover:bg-surface-container transition-colors"
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full bg-tertiary" />
                <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">{f.name}</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-headline-sm text-headline-sm text-on-surface">{f.count}</span>
                <span className="font-label-sm text-label-sm text-outline">{f.share}%</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-space-md mb-space-lg">
        <div className="xl:col-span-2 bg-surface-container-lowest p-space-lg rounded shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between mb-space-md">
            <div>
              <span className="font-label-caps text-label-caps uppercase text-outline">Oylik Yetakchilar</span>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">Eng Ko&apos;p Sotilayotgan Flakonlar</h2>
            </div>
            <span className="font-label-sm text-label-sm bg-secondary-container px-2 py-1 rounded">Top 5 Bestseller</span>
          </div>
          <div className="divide-y divide-surface-container">
            {(stats?.topSellers ?? []).map((item) => (
              <div key={`${item.productId}-${item.ml}`} className="flex items-center gap-space-md py-space-sm">
                <div className="w-12 h-14 bg-surface-container-low rounded flex items-center justify-center overflow-hidden shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="w-full h-full object-contain" alt={item.name} src={item.image} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-title-editorial text-title-editorial text-on-surface truncate">{item.name}</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {item.ml}ml · Qoldiq: {item.stock} ta
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-label-md text-label-md text-on-surface font-semibold">{item.sold} flakon</p>
                  <p className="font-label-sm text-label-sm text-outline">{priceUzs(item.revenue)}</p>
                </div>
              </div>
            ))}
            {!stats ? <p className="font-body-sm text-body-sm text-on-surface-variant py-space-md">Yuklanmoqda…</p> : null}
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-lg rounded shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between mb-space-md">
            <div>
              <span className="font-label-caps text-label-caps uppercase text-error">Ombor Nazorati</span>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">Kritik Qoldiqdagi Atirlar</h2>
            </div>
            <span className="font-label-sm text-label-sm bg-error-container text-on-error-container px-2 py-1 rounded">
              {stats?.products.critical ?? 0} ta kam
            </span>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
            Flakon soni 10 donadan kam qolgan pozitsiyalar. Distribyutsiya va qadoqlash rejasiga qo&apos;shish tavsiya etiladi.
          </p>
          <div className="space-y-space-sm">
            {(stats?.lowStock ?? []).map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-space-sm p-space-sm bg-surface-container-low rounded">
                <div className="min-w-0">
                  <p className="font-title-editorial text-title-editorial text-on-surface truncate">{p.name}</p>
                  <p className="font-label-sm text-label-sm text-outline truncate">
                    {p.sku} · {p.volumes[0]?.ml ?? 100}ml
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className={`font-label-md text-label-md font-semibold ${p.stock === 0 ? "text-error" : "text-tertiary"}`}>{p.stock} dona</span>
                  <Link href={`/atelier/katalog?q=${encodeURIComponent(p.name)}`} className="block font-label-sm text-label-sm underline text-on-surface-variant">
                    To&apos;ldirish
                  </Link>
                </div>
              </div>
            ))}
            {stats && stats.lowStock.length === 0 ? (
              <p className="font-body-sm text-body-sm text-on-surface-variant">Barcha flakonlar yetarli zaxirada.</p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="bg-surface-container-lowest rounded shadow-[0_2px_12px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="p-space-lg flex items-center justify-between">
          <div>
            <span className="font-label-caps text-label-caps uppercase text-outline">Oxirgi Harakatlar</span>
            <h2 className="font-headline-sm text-headline-sm text-on-surface">So&apos;nggi Buyurtmalar</h2>
          </div>
          <Link href="/atelier/buyurtmalar" className="font-label-md text-label-md text-primary hover:text-secondary transition-colors">
            Barchasi →
          </Link>
        </div>
        <table className="w-full text-left">
          <thead className="bg-surface-container-low font-label-caps text-label-caps uppercase text-outline">
            <tr>
              <th className="px-space-lg py-space-sm">Kod</th>
              <th className="px-space-md py-space-sm">Xaridor</th>
              <th className="px-space-md py-space-sm">Shahar</th>
              <th className="px-space-md py-space-sm">Summa</th>
              <th className="px-space-md py-space-sm">Status</th>
              <th className="px-space-lg py-space-sm">Sana</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
            {(stats?.recentOrders ?? []).map((order) => (
              <tr key={order.id} className="hover:bg-surface-container-low/60 transition-colors">
                <td className="px-space-lg py-space-sm font-medium text-on-surface">{order.code}</td>
                <td className="px-space-md py-space-sm">{order.customer.name}</td>
                <td className="px-space-md py-space-sm">{order.city}</td>
                <td className="px-space-md py-space-sm">{priceUzs(order.total)}</td>
                <td className="px-space-md py-space-sm">
                  <span className="font-label-caps text-label-caps uppercase bg-surface-container px-2 py-0.5 rounded">{STATUS_LABEL[order.status] ?? order.status}</span>
                </td>
                <td className="px-space-lg py-space-sm text-on-surface-variant">{shortDate(order.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
