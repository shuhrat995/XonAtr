"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { useRealtime } from "@/components/admin/useRealtime";
import { priceUzs, shortDate, timeAgo } from "@/lib/format";
import { useSiteSettings } from "@/lib/settings-context";
import type { Order } from "@/lib/types";

type OrdersResponse = {
  items: Order[];
  total: number;
  page: number;
  pages: number;
  counts: Record<string, number>;
};

const TABS = [
  { key: "all", label: "Barchasi" },
  { key: "yangi", label: "Yangi" },
  { key: "tasdiqlangan", label: "Tasdiqlangan" },
  { key: "yetkazilmoqda", label: "Yetkazilmoqda" },
  { key: "yakunlangan", label: "Yakunlangan" },
  { key: "bekor", label: "Bekor" },
];

const STATUS_LABEL: Record<string, string> = {
  yangi: "Yangi",
  tasdiqlangan: "Tasdiqlangan",
  yetkazilmoqda: "Yetkazilmoqda",
  yakunlangan: "Yakunlangan",
  bekor: "Bekor qilingan",
};

const STATUS_STYLE: Record<string, string> = {
  yangi: "bg-tertiary-fixed text-on-tertiary-fixed",
  tasdiqlangan: "bg-secondary-container text-on-secondary-container",
  yetkazilmoqda: "bg-primary-fixed text-on-primary-fixed",
  yakunlangan: "bg-surface-container-highest text-on-surface-variant",
  bekor: "bg-error-container text-on-error-container",
};

export default function AdminOrders() {
  const { demoMode } = useSiteSettings();
  const [data, setData] = useState<OrdersResponse | null>(null);
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<Order | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    const status = new URLSearchParams(window.location.search).get("status");
    if (status && TABS.some((item) => item.key === status)) setTab(status);
  }, []);

  function openDetail(order: Order) {
    setDetail(order);
    setNoteDraft(order.note ?? "");
  }

  const load = useCallback(() => {
    const params = new URLSearchParams({ status: tab, page: String(page), limit: "15" });
    if (debounced) params.set("q", debounced);
    fetch(`/api/orders?${params.toString()}`)
      .then(async (r) => {
        if (r.status === 401) {
          window.location.href = "/atelier/login";
          throw new Error("Sessiya tugagan");
        }
        if (!r.ok) throw new Error("Buyurtmalar yuklanmadi");
        return r.json() as Promise<OrdersResponse>;
      })
      .then((res) => {
        setData(res);
        setDetail((current) => (current ? res.items.find((o) => o.id === current.id) ?? current : null));
        if (page > res.pages) setPage(res.pages);
      })
      .catch((err) => setMessage(err instanceof Error ? err.message : "Buyurtmalar yuklanmadi"));
  }, [tab, page, debounced]);

  // Real vaqt: yangi buyurtma yoki status o'zgarishi darhol ko'rinadi.
  useRealtime(load);

  useEffect(() => {
    load();
    // Zaxira polling: real vaqt ulanishi uzilsa ham 15 soniyada yangilanadi.
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, 15_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  useEffect(() => {
    if (!detail) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) setDetail(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detail, busy]);

  async function remove(order: Order) {
    if (!window.confirm(`${order.code} buyurtmasini o'chirishni tasdiqlaysizmi? Qoldiq katalogga qaytariladi.`)) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(`/api/orders/${order.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "O'chirilmadi");
      setMessage(`${order.code}: buyurtma o'chirildi, qoldiq qaytarildi`);
      setDetail(null);
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Xatolik");
    } finally {
      setBusy(false);
    }
  }

  async function update(order: Order, patch: { status?: string; note?: string }, successText?: string) {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Yangilanmadi");
      setMessage(successText ?? `${order.code}: ${STATUS_LABEL[json.status] ?? json.status} holatiga o'tkazildi`);
      setDetail((current) => (current && current.id === json.id ? json : current));
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Xatolik");
    } finally {
      setBusy(false);
    }
  }

  async function saveNote() {
    if (!detail) return;
    await update(detail, { note: noteDraft }, `${detail.code}: izoh saqlandi`);
  }

  const exportHref = `/api/orders/export?status=${encodeURIComponent(tab)}${debounced ? `&q=${encodeURIComponent(debounced)}` : ""}`;

  return (
    <AdminShell
      active="orders"
      query={query}
      onQuery={(value) => {
        setQuery(value);
        setPage(1);
      }}
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md mt-space-md mb-space-lg">
        <div>
          <span className="font-label-caps text-label-caps uppercase text-tertiary">Xaridorlar Boshqaruvi</span>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">Buyurtmalar CRM</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            {data ? `${data.total} buyurtma · ${data.counts?.yangi ?? 0} tasi yangi` : "Yuklanmoqda…"}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 self-start lg:self-auto max-w-full">
          <a
            href={exportHref}
            className="flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap px-space-md py-1.5 rounded font-label-md text-label-md bg-surface-container hover:bg-secondary-container hover:text-on-secondary-container transition-colors"
          >
            <span className="material-symbols-outlined text-base">file_download</span>
            CSV eksport
          </a>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none" id="orderFilterTabs">
            {TABS.map((t) => (
              <button
                key={t.key}
                className={`px-space-md py-1.5 rounded font-label-md text-label-md transition-all whitespace-nowrap ${
                  tab === t.key ? "bg-primary text-on-primary font-medium" : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface"
                }`}
                type="button"
                onClick={() => {
                  setTab(t.key);
                  setPage(1);
                }}
              >
                {t.label}
                {data?.counts?.[t.key] !== undefined ? <span className="ml-1.5 opacity-70">{data.counts[t.key]}</span> : null}
              </button>
            ))}
          </div>
        </div>
      </div>

      {message ? <p className="mb-space-md font-body-sm text-body-sm text-tertiary">{message}</p> : null}

      <div className="bg-surface-container-lowest rounded shadow-[0_2px_12px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-container-low font-label-caps text-label-caps uppercase text-outline">
              <tr>
                <th className="px-space-lg py-space-sm">Buyurtma</th>
                <th className="px-space-md py-space-sm">Xaridor</th>
                <th className="px-space-md py-space-sm">Viloyat / shahar</th>
                <th className="px-space-md py-space-sm">Manba</th>
                <th className="px-space-md py-space-sm">Summa</th>
                <th className="px-space-md py-space-sm">Status</th>
                <th className="px-space-lg py-space-sm text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
              {(data?.items ?? []).map((order) => (
                <tr key={order.id} className="hover:bg-surface-container-low/60 transition-colors">
                  <td className="px-space-lg py-space-sm">
                    <Link className="font-medium text-on-surface hover:text-primary transition-colors" href={`/atelier/buyurtmalar/${order.id}`}>
                      {order.code}
                    </Link>
                    <p className="font-label-sm text-label-sm text-outline">{shortDate(order.createdAt)} · {timeAgo(order.createdAt)}</p>
                  </td>
                  <td className="px-space-md py-space-sm">
                    <p>{order.customer.name}</p>
                    <p className="font-label-sm text-label-sm text-outline">{order.customer.phone}</p>
                  </td>
                  <td className="px-space-md py-space-sm">{order.city}</td>
                  <td className="px-space-md py-space-sm">
                    <span className="bg-surface-container px-2 py-0.5 rounded font-label-sm text-label-sm text-on-surface-variant whitespace-nowrap">
                      {order.source ?? "Sayt"}
                    </span>
                  </td>
                  <td className="px-space-md py-space-sm">{priceUzs(order.total)}</td>
                  <td className="px-space-md py-space-sm">
                    <select
                      className={`px-2 py-1 rounded font-label-sm text-label-sm focus:outline-none ${STATUS_STYLE[order.status] ?? "bg-surface-container"}`}
                      value={order.status}
                      disabled={busy || demoMode}
                      onChange={(e) => update(order, { status: e.target.value })}
                    >
                      {Object.entries(STATUS_LABEL).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-space-lg py-space-sm text-right">
                    <button
                      type="button"
                      className="font-label-sm text-label-sm px-2 py-1 rounded bg-surface-container hover:bg-secondary-container transition-colors"
                      onClick={() => openDetail(order)}
                    >
                      Batafsil
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data && data.items.length === 0 ? <p className="p-space-lg font-body-sm text-body-sm text-on-surface-variant">Bu holatda buyurtma yo&apos;q.</p> : null}
      </div>

      <div className="flex items-center justify-between mt-space-md">
        <span className="font-label-sm text-label-sm text-on-surface-variant">
          Sahifa {data?.page ?? 1} / {data?.pages ?? 1}
        </span>
        <div className="flex items-center gap-space-xs">
          <button
            className="px-space-md py-2 rounded bg-surface-container-lowest font-label-md text-label-md disabled:opacity-40"
            disabled={(data?.page ?? 1) <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            type="button"
          >
            ← Oldingi
          </button>
          <button
            className="px-space-md py-2 rounded bg-surface-container-lowest font-label-md text-label-md disabled:opacity-40"
            disabled={(data?.page ?? 1) >= (data?.pages ?? 1)}
            onClick={() => setPage((p) => p + 1)}
            type="button"
          >
            Keyingi →
          </button>
        </div>
      </div>

      {detail ? (
        <div className="fixed inset-0 z-[60] bg-inverse-surface/40 backdrop-blur-sm flex justify-end" onClick={() => setDetail(null)}>
          <div className="w-full sm:w-[520px] h-full bg-surface-container-lowest shadow-2xl p-space-lg overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-space-md">
              <div>
                <span className="font-label-caps text-label-caps uppercase text-tertiary">{detail.code}</span>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">{detail.customer.name}</h2>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  className="font-label-sm text-label-sm px-2 py-1 rounded bg-surface-container hover:bg-secondary-container transition-colors"
                  href={`/atelier/buyurtmalar/${detail.id}`}
                >
                  To&apos;liq ko&apos;rish
                </Link>
                <button type="button" className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center" onClick={() => setDetail(null)}>
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>
            </div>

            <div className="space-y-space-sm mb-space-md">
              <a
                className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors"
                href={`tel:${detail.customer.phone.replace(/[^\d+]/g, "")}`}
              >
                {detail.customer.phone}
              </a>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                {detail.city}, {detail.address}
              </p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                {shortDate(detail.createdAt)}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="font-label-sm text-label-sm bg-surface-container px-2 py-1 rounded text-on-surface-variant">
                  To&apos;lov: {detail.payment}
                </span>
                <span className="font-label-sm text-label-sm bg-secondary-container text-on-secondary-container px-2 py-1 rounded">
                  Qayerdan: {detail.source ?? "Sayt"}
                </span>
              </div>
            </div>

            <div className="space-y-space-sm mb-space-md">
              {detail.items.map((item) => (
                <div key={`${item.productId}-${item.ml}`} className="flex items-center gap-space-sm p-space-sm bg-surface-container-low rounded">
                  <div className="w-12 h-14 bg-surface-container-lowest rounded flex items-center justify-center overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="w-full h-full object-contain" alt={item.name} src={item.image} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-title-editorial text-title-editorial text-on-surface truncate">{item.name}</p>
                    <p className="font-label-sm text-label-sm text-outline">
                      {item.ml}ml × {item.qty}
                    </p>
                  </div>
                  <span className="font-label-md text-label-md text-on-surface">{priceUzs(item.price * item.qty)}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between p-space-md bg-surface-container rounded mb-space-md">
              <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">Jami</span>
              <span className="font-headline-sm text-headline-sm text-on-surface">{priceUzs(detail.total)}</span>
            </div>

            <label className="block font-label-sm text-label-sm text-on-surface">
              Status
              <select
                className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none"
                value={detail.status}
                disabled={busy || demoMode}
                onChange={(e) => update(detail, { status: e.target.value })}
              >
                {Object.entries(STATUS_LABEL).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block font-label-sm text-label-sm text-on-surface mt-space-sm">
              Buyurtma izohi
              <textarea
                className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none resize-none"
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Mijoz izohi yoki ichki eslatma…"
              />
            </label>
            <div className="flex justify-end mt-space-xs">
              <button
                className="px-space-md py-1.5 rounded bg-surface-container hover:bg-secondary-container font-label-sm text-label-sm transition-colors disabled:opacity-50"
                disabled={busy || noteDraft === (detail.note ?? "")}
                onClick={saveNote}
                type="button"
              >
                Izohni saqlash
              </button>
            </div>

            <button
              className="mt-space-md w-full border border-error/40 text-error hover:bg-error-container/40 rounded py-2.5 font-label-md text-label-md transition-colors disabled:opacity-60"
              disabled={busy || demoMode}
              onClick={() => remove(detail)}
              type="button"
            >
              Buyurtmani o&apos;chirish (qoldiq qaytariladi)
            </button>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
