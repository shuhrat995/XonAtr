"use client";

import { useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import NotePicker from "@/components/admin/NotePicker";
import { NOTE_LIBRARY } from "@/lib/notes";
import { priceUzs } from "@/lib/format";
import type { Product, ProductsResponse } from "@/lib/types";

const FAMILIES = [
  { key: "all", name: "Barcha toifalar" },
  { key: "oud", name: "Sharqona & Oud" },
  { key: "floral", name: "Gulli & Sitrus" },
  { key: "woody", name: "Qahrabo & Yog'och" },
  { key: "gourmand", name: "Niche Gourman" },
  { key: "fresh", name: "Unisex Fresh" },
];

const STOCK_FILTERS: Record<string, string> = {
  critical: "Kritik qoldiq (10 dan kam)",
  in: "Omborda mavjud",
  out: "Tugagan (0 dona)",
};

const STATUS_FILTERS: Record<string, string> = {
  faol: "Faol",
  arxiv: "Arxivda",
};

const SORTS = [
  { key: "default", label: "Standart tartib" },
  { key: "name", label: "Nomi (A–Z)" },
  { key: "price-desc", label: "Narx (qimmatdan)" },
  { key: "price-asc", label: "Narx (arzonidan)" },
  { key: "stock-asc", label: "Qoldiq (kamdan)" },
];

type FormState = {
  id?: string;
  name: string;
  sku: string;
  familyKey: string;
  price: string;
  price50: string;
  stock: string;
  longevity: string;
  description: string;
  image: string;
  notesImage: string;
  notesTop: string;
  notesMid: string;
  notesBase: string;
  gender: string;
};

const DEFAULT_IMAGE =
  "/images/products/img/Dropped_Image.png";

const EMPTY_FORM: FormState = {
  name: "",
  sku: "",
  familyKey: "oud",
  price: "",
  price50: "",
  stock: "",
  longevity: "",
  description: "",
  image: "",
  notesImage: "",
  notesTop: "",
  notesMid: "",
  notesBase: "",
  gender: "Unisex",
};

export default function AdminCatalog() {
  const [data, setData] = useState<ProductsResponse | null>(null);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [family, setFamily] = useState("all");
  const [stock, setStock] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<FormState | null>(null);
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const f = params.get("family");
    const s = params.get("stock");
    const st = params.get("status");
    const so = params.get("sort");
    if (q) setQuery(q);
    if (f) setFamily(f);
    if (s) setStock(s);
    if (st) setStatus(st);
    if (so) setSort(so);
    if (params.get("new") === "1") {
      setForm(EMPTY_FORM);
      params.delete("new");
      window.history.replaceState({}, "", `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}${window.location.hash}`);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query]);

  const load = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "20", family, stock, status, sort });
    if (debounced) params.set("q", debounced);
    fetch(`/api/products?${params.toString()}`)
      .then(async (r) => {
        if (r.status === 401) {
          window.location.href = "/atelier/login";
          throw new Error("Sessiya tugagan");
        }
        if (!r.ok) throw new Error("Katalog yuklanmadi");
        return r.json() as Promise<ProductsResponse>;
      })
      .then((res) => {
        setData(res);
        if (page > res.pages) setPage(res.pages);
      })
      .catch((err) => setMessage(err instanceof Error ? err.message : "Katalog yuklanmadi"))
      .finally(() => setLoading(false));
  }, [page, family, stock, status, sort, debounced]);

  useEffect(load, [load]);

  useEffect(() => {
    if (!form) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) setForm(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [form, busy]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form) return;
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const keepOpen = submitter?.value === "again";
    if (!form.image.trim()) {
      setMessage("Avval mahsulot rasmini yuklang");
      return;
    }
    if (!form.notesImage.trim()) {
      setMessage("Avval notalar rasmini yuklang");
      return;
    }
    if (!form.notesTop.trim() || !form.notesMid.trim() || !form.notesBase.trim()) {
      setMessage("Bosh, yurak va asos notalardan kamida bittasini tanlang");
      return;
    }
    const longevity = Number(form.longevity);
    if (!Number.isInteger(longevity) || longevity < 1 || longevity > 240) {
      setMessage("Atir necha soatgacha turishini yozing (1–240)");
      return;
    }
    const price = Number(form.price);
    if (!Number.isFinite(price) || price <= 0) {
      setMessage("100 ml narxini to'g'ri kiriting");
      return;
    }
    const price50 = form.price50.trim() ? Number(form.price50) : undefined;
    if (price50 !== undefined && (!Number.isFinite(price50) || price50 <= 0 || price50 >= price)) {
      setMessage("50 ml narxi 100 ml narxidan kichik va musbat bo'lishi kerak");
      return;
    }
    const stock = form.stock.trim() ? Number(form.stock) : 0;
    if (!Number.isInteger(stock) || stock < 0) {
      setMessage("Qoldiq manfiy bo'lmagan butun son bo'lishi kerak");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const payload = {
        name: form.name,
        sku: form.sku || undefined,
        familyKey: form.familyKey,
        family: FAMILIES.find((f) => f.key === form.familyKey)?.name ?? "Sharqona & Oud",
        price,
        price50,
        stock,
        longevityHours: longevity,
        description: form.description,
        image: form.image.trim() || DEFAULT_IMAGE,
        notesImage: form.notesImage.trim(),
        notesTop: form.notesTop,
        notesMid: form.notesMid,
        notesBase: form.notesBase,
        gender: form.gender,
      };
      const res = await fetch(form.id ? `/api/products/${form.id}` : "/api/products", {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Saqlanmadi");
      if (form.id) {
        setMessage("Mahsulot yangilandi");
      } else if (keepOpen) {
        setMessage("Yangi mahsulot qo'shildi — keyingisini kiriting");
      } else {
        setMessage("Yangi mahsulot qo'shildi");
      }
      if (keepOpen && !form.id) {
        setForm({ ...EMPTY_FORM, familyKey: form.familyKey, gender: form.gender });
      } else {
        setForm(null);
      }
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Xatolik");
    } finally {
      setBusy(false);
    }
  }

  async function uploadImage(file: File, target: "image" | "notesImage" = "image") {
    setUploading(true);
    setMessage("");
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Rasm yuklanmadi");
      setForm((current) => (current ? { ...current, [target]: json.url } : current));
      setMessage(target === "image" ? "Mahsulot rasmi yuklandi" : "Notalar rasmi yuklandi");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Rasm yuklanmadi");
    } finally {
      setUploading(false);
    }
  }

  async function remove(product: Product) {
    if (!confirm(`${product.name} o'chirilsinmi?`)) return;
    setMessage("");
    try {
      const res = await fetch(`/api/products/${product.id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Mahsulot o'chirilmadi");
      setMessage(`${product.name} o'chirildi`);
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Mahsulot o'chirilmadi");
    }
  }

  async function patchProduct(product: Product, patch: { stock?: number; status?: string }, successText: string) {
    setBusyId(product.id);
    setMessage("");
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Yangilanmadi");
      setMessage(`${product.name}: ${successText}`);
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Xatolik");
    } finally {
      setBusyId(null);
    }
  }

  function adjustStock(product: Product, delta: number) {
    const nextStock = Math.max(0, product.stock + delta);
    if (nextStock === product.stock) return;
    patchProduct(product, { stock: nextStock }, `qoldiq ${nextStock} dona`);
  }

  function toggleStatus(product: Product) {
    const nextStatus = product.status === "faol" ? "arxiv" : "faol";
    patchProduct(product, { status: nextStatus }, nextStatus === "faol" ? "faollashtirildi" : "arxivga o'tkazildi");
  }

  function clearFilters() {
    setFamily("all");
    setStock("");
    setStatus("");
    setSort("default");
    setPage(1);
    const url = new URL(window.location.href);
    url.searchParams.delete("family");
    url.searchParams.delete("stock");
    url.searchParams.delete("status");
    url.searchParams.delete("sort");
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  }

  const activeFamilyName = family !== "all" ? FAMILIES.find((f) => f.key === family)?.name ?? family : "";
  const activeStockName = stock ? STOCK_FILTERS[stock] ?? stock : "";
  const activeStatusName = status ? STATUS_FILTERS[status] ?? status : "";

  return (
    <AdminShell
      active={stock === "critical" ? "stock" : "catalog"}
      query={query}
      onQuery={(value) => {
        setQuery(value);
        setPage(1);
      }}
      action={
        <button
          type="button"
          onClick={() => setForm(EMPTY_FORM)}
          className="flex shrink-0 items-center gap-2 whitespace-nowrap px-space-sm sm:px-space-md py-2 bg-primary text-on-primary font-label-md text-label-md rounded hover:bg-secondary transition-colors shadow-[0_2px_6px_rgba(98,92,74,0.15)]"
        >
          <span className="material-symbols-outlined text-base">add</span>
          <span>Yangi Atir Qo&apos;shish</span>
        </button>
      }
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md mt-space-md mb-space-lg">
        <div>
          <span className="font-label-caps text-label-caps uppercase text-tertiary">Nomenklatura Boshqaruvi</span>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">Atirlar Katalogi &amp; Nomenklatura</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            {data ? `${data.total} ta pozitsiya topildi · jami ${data.facets.totalStock} dona zaxirada` : "Yuklanmoqda…"}
          </p>
          {activeFamilyName || activeStockName || activeStatusName ? (
            <div className="flex flex-wrap items-center gap-2 mt-2">
              {activeFamilyName ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-container px-3 py-1 font-label-sm text-label-sm text-on-secondary-container">
                  <span className="material-symbols-outlined text-[14px]">category</span>
                  Toifa: {activeFamilyName}
                </span>
              ) : null}
              {activeStockName ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-container px-3 py-1 font-label-sm text-label-sm text-on-secondary-container">
                  <span className="material-symbols-outlined text-[14px]">inventory_2</span>
                  Qoldiq: {activeStockName}
                </span>
              ) : null}
              {activeStatusName ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-container px-3 py-1 font-label-sm text-label-sm text-on-secondary-container">
                  <span className="material-symbols-outlined text-[14px]">visibility</span>
                  Holat: {activeStatusName}
                </span>
              ) : null}
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-full border border-outline-variant/60 px-2.5 py-1 font-label-sm text-label-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
              >
                <span className="material-symbols-outlined text-[14px]">close</span>
                Tozalash
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <div className="bg-surface-container-lowest rounded p-space-sm sm:p-space-md shadow-[0_2px_12px_rgba(0,0,0,0.03)] mb-space-md flex flex-wrap items-center gap-2">
        <span className="material-symbols-outlined text-outline text-lg hidden sm:inline">filter_alt</span>
        <select
          aria-label="Toifa bo'yicha filtr"
          className="bg-surface-container-low px-3 py-2 rounded font-label-md text-label-md text-on-surface focus:outline-none"
          value={family}
          onChange={(e) => {
            setFamily(e.target.value);
            setPage(1);
          }}
        >
          {FAMILIES.map((f) => (
            <option key={f.key} value={f.key}>
              {f.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Qoldiq bo'yicha filtr"
          className="bg-surface-container-low px-3 py-2 rounded font-label-md text-label-md text-on-surface focus:outline-none"
          value={stock}
          onChange={(e) => {
            setStock(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Barcha qoldiqlar</option>
          {Object.entries(STOCK_FILTERS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="Holat bo'yicha filtr"
          className="bg-surface-container-low px-3 py-2 rounded font-label-md text-label-md text-on-surface focus:outline-none"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Barcha holatlar</option>
          {Object.entries(STATUS_FILTERS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="Saralash"
          className="bg-surface-container-low px-3 py-2 rounded font-label-md text-label-md text-on-surface focus:outline-none"
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
        >
          {SORTS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
        <span className="ml-auto font-label-sm text-label-sm text-on-surface-variant">
          {data ? `${data.total} pozitsiya · ${data.facets.totalStock} dona` : "Yuklanmoqda…"}
        </span>
      </div>

      {message ? <p className="mb-space-md font-body-sm text-body-sm text-tertiary">{message}</p> : null}

      <div className="bg-surface-container-lowest rounded shadow-[0_2px_12px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-left">
            <thead className="bg-surface-container-low font-label-caps text-label-caps uppercase text-outline">
              <tr>
                <th className="px-space-lg py-space-sm">Flakon</th>
                <th className="px-space-md py-space-sm">Toifa</th>
                <th className="px-3 py-space-sm whitespace-nowrap">50ml</th>
                <th className="px-3 py-space-sm whitespace-nowrap">100ml</th>
                <th className="px-3 py-space-sm whitespace-nowrap">Qoldiq</th>
                <th className="px-3 py-space-sm whitespace-nowrap">Holat</th>
                <th className="px-space-md py-space-sm text-right whitespace-nowrap">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container/60 font-body-sm text-body-sm">
              {(data?.items ?? []).map((p) => {
                return (
                  <tr
                    key={p.id}
                    className={`hover:bg-surface-container-low/60 transition-colors ${p.status === "arxiv" ? "opacity-60" : ""}`}
                  >
                    <td className="px-space-lg py-space-sm">
                      <div className="flex items-center gap-space-sm">
                        <div className="w-9 h-11 bg-surface-container-low rounded flex items-center justify-center overflow-hidden shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img className="w-full h-full object-contain" alt={p.name} src={p.image} loading="lazy" decoding="async" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-title-editorial text-title-editorial text-on-surface truncate">{p.name}</p>
                          <p className="font-label-sm text-label-sm text-outline">{p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-space-md py-space-sm text-on-surface-variant">{p.family}</td>
                    <td className="px-3 py-space-sm whitespace-nowrap">{priceUzs(p.volumes[0]?.price ?? p.price)}</td>
                    <td className="px-3 py-space-sm font-medium whitespace-nowrap">{priceUzs(p.volumes[1]?.price ?? p.price)}</td>
                    <td className="px-3 py-space-sm whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <button
                          aria-label={`${p.name} qoldig'ini kamaytirish`}
                          className="w-6 h-6 flex items-center justify-center rounded bg-surface-container hover:bg-error-container/60 disabled:opacity-30 transition-colors"
                          disabled={busyId === p.id || p.stock === 0}
                          onClick={() => adjustStock(p, -1)}
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[14px]">remove</span>
                        </button>
                        <span className={`font-label-md text-label-md font-semibold min-w-[58px] text-center ${p.stock < 10 ? "text-error" : "text-on-surface"}`}>
                          {p.stock} dona
                        </span>
                        <button
                          aria-label={`${p.name} qoldig'ini oshirish`}
                          className="w-6 h-6 flex items-center justify-center rounded bg-surface-container hover:bg-secondary-container disabled:opacity-30 transition-colors"
                          disabled={busyId === p.id}
                          onClick={() => adjustStock(p, 1)}
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[14px]">add</span>
                        </button>
                      </div>
                    </td>
                    <td className="px-3 py-space-sm whitespace-nowrap">
                      <button
                        className={`px-2 py-0.5 rounded font-label-sm text-label-sm transition-colors ${
                          p.status === "faol"
                            ? "bg-secondary-container text-on-secondary-container hover:opacity-80"
                            : "bg-surface-container text-outline hover:bg-surface-container-high"
                        }`}
                        disabled={busyId === p.id}
                        onClick={() => toggleStatus(p)}
                        title={p.status === "faol" ? "Arxivga o'tkazish" : "Faollashtirish"}
                        type="button"
                      >
                        {p.status === "faol" ? "Faol" : "Arxiv"}
                      </button>
                    </td>
                    <td className="px-space-md py-space-sm">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          className="font-label-sm text-label-sm px-2 py-1 rounded bg-surface-container hover:bg-surface-container-high transition-colors"
                          onClick={() => {
                            setForm({
                              name: `${p.name} (nusxa)`,
                              sku: "",
                              familyKey: p.familyKey,
                              price: String(p.volumes[1]?.price ?? p.price),
                              price50: String(p.volumes[0]?.price ?? ""),
                              stock: String(p.stock),
                              longevity: p.longevityHours ? String(p.longevityHours) : "",
                              description: p.description,
                              image: p.image,
                              notesImage: p.notesImage ?? "",
                              notesTop: p.notes.top.join(", "),
                              notesMid: p.notes.mid.join(", "),
                              notesBase: p.notes.base.join(", "),
                              gender: p.gender,
                            });
                            setMessage("Nusxa tayyorlandi — nomi, narxi va rasmini o'zgartiring");
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          Nusxa
                        </button>
                        <button
                          type="button"
                          className="font-label-sm text-label-sm px-2 py-1 rounded bg-surface-container hover:bg-secondary-container transition-colors"
                          onClick={() =>
                            setForm({
                              id: p.id,
                              name: p.name,
                              sku: p.sku,
                              familyKey: p.familyKey,
                              price: String(p.volumes[1]?.price ?? p.price),
                              price50: String(p.volumes[0]?.price ?? ""),
                              stock: String(p.stock),
                              longevity: p.longevityHours ? String(p.longevityHours) : "",
                              description: p.description,
                              image: p.image,
                              notesImage: p.notesImage ?? "",
                              notesTop: p.notes.top.join(", "),
                              notesMid: p.notes.mid.join(", "),
                              notesBase: p.notes.base.join(", "),
                              gender: p.gender,
                            })
                          }
                        >
                          Tahrirlash
                        </button>
                        <button
                          type="button"
                          className="font-label-sm text-label-sm px-2 py-1 rounded bg-error-container text-on-error-container hover:opacity-80 transition-opacity"
                          onClick={() => remove(p)}
                        >
                          O&apos;chirish
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {loading ? <p className="p-space-lg font-body-sm text-body-sm text-on-surface-variant">Yuklanmoqda…</p> : null}
        {!loading && (data?.items.length ?? 0) === 0 ? (
          <p className="p-space-lg font-body-sm text-body-sm text-on-surface-variant">Hech narsa topilmadi.</p>
        ) : null}
      </div>

      <div className="flex items-center justify-between mt-space-md">
        <span className="font-label-sm text-label-sm text-on-surface-variant">
          Sahifa {data?.page ?? 1} / {data?.pages ?? 1} · {data?.total ?? 0} pozitsiya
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

      {form ? (
        <div
          className="fixed inset-0 z-[60] bg-inverse-surface/40 backdrop-blur-sm flex items-center justify-center p-space-md"
          onClick={(event) => {
            if (event.target === event.currentTarget && !busy) setForm(null);
          }}
        >
          <form
            onSubmit={save}
            className="w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain bg-surface-container-lowest rounded-lg shadow-xl p-space-lg space-y-space-sm"
          >
            <div className="flex items-center justify-between mb-space-sm">
              <h2 className="font-headline-sm text-headline-sm text-on-surface">{form.id ? "Mahsulotni tahrirlash" : "Yangi atir qo'shish"}</h2>
              <button type="button" onClick={() => setForm(null)} className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <label className="block font-label-sm text-label-sm text-on-surface">
              Nomi <span className="text-error">*</span>
              <input
                className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded-lg font-body-md focus:outline-none"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Masalan: Le Gemme Tygar"
                required
              />
            </label>
            <div className="grid grid-cols-2 gap-space-sm">
              <label className="block font-label-sm text-label-sm text-on-surface">
                SKU <span className="text-outline font-normal">(ixtiyoriy)</span>
                <input
                  className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded-lg font-body-md focus:outline-none"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="Bo'sh qolsa o'zi yaratiladi"
                />
              </label>
              <label className="block font-label-sm text-label-sm text-on-surface">
                Toifa
                <select
                  className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded-lg font-body-md focus:outline-none"
                  value={form.familyKey}
                  onChange={(e) => setForm({ ...form, familyKey: e.target.value })}
                >
                  {FAMILIES.filter((f) => f.key !== "all").map((f) => (
                    <option key={f.key} value={f.key}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block font-label-sm text-label-sm text-on-surface">
                100 ml narxi (so&apos;m) <span className="text-error">*</span>
                <input
                  type="number"
                  className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded-lg font-body-md focus:outline-none"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </label>
              <label className="block font-label-sm text-label-sm text-on-surface">
                50 ml narxi (so&apos;m)
                <input
                  type="number"
                  className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded-lg font-body-md focus:outline-none"
                  value={form.price50}
                  onChange={(e) => setForm({ ...form, price50: e.target.value })}
                  placeholder="Bo'sh qolsa o'zi hisoblanadi"
                />
              </label>
              <label className="block font-label-sm text-label-sm text-on-surface">
                Omborda necha dona <span className="text-error">*</span>
                <input
                  type="number"
                  className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded-lg font-body-md focus:outline-none"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  placeholder="Masalan: 20"
                  required
                />
              </label>
              <label className="block font-label-sm text-label-sm text-on-surface">
                Necha soatgacha turadi? <span className="text-error">*</span>
                <input
                  type="number"
                  min={1}
                  max={240}
                  className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded-lg font-body-md focus:outline-none"
                  value={form.longevity}
                  onChange={(e) => setForm({ ...form, longevity: e.target.value })}
                  placeholder="Masalan: 12"
                  required
                />
                <span className="mt-1 block font-label-sm text-label-sm text-outline">Terida necha soat turishini yozing.</span>
              </label>
            </div>
            <div className="rounded bg-surface-container-low p-space-sm space-y-2">
              <label className="block font-label-sm text-label-sm text-on-surface">
                Mahsulot rasmi <span className="text-error">*</span>
              </label>
              <div className="flex items-center gap-space-sm">
                <div className="w-16 h-20 bg-surface-container-lowest rounded flex items-center justify-center overflow-hidden shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="w-full h-full object-contain" alt="Ko'rinish" src={form.image.trim() || DEFAULT_IMAGE} loading="lazy" decoding="async" />
                </div>
                <div className="flex-1 space-y-2 min-w-0">
                  <input
                    className="w-full bg-surface-container-lowest px-space-md py-2 rounded font-body-md focus:outline-none"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="Rasm URL yoki pastdan fayl yuklang"
                  />
                  <label className="inline-flex items-center gap-2 px-space-md py-2 bg-surface-container text-on-surface rounded font-label-sm text-label-sm cursor-pointer hover:bg-surface-container-high transition-colors">
                    <span className="material-symbols-outlined text-[18px]">upload</span>
                    <span>{uploading ? "Yuklanmoqda…" : "Kompyuterdan rasm yuklash"}</span>
                    <input
                      className="hidden"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                      disabled={uploading}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) uploadImage(file, "image");
                        e.target.value = "";
                      }}
                    />
                  </label>
                  <p className="font-label-sm text-label-sm text-outline">JPEG, PNG, WEBP, GIF yoki AVIF · 10 MB gacha</p>
                </div>
              </div>
            </div>
            <div className="rounded bg-surface-container-low p-space-sm space-y-2">
              <label className="block font-label-sm text-label-sm text-on-surface">
                Notalar rasmi <span className="text-error">*</span>
              </label>
              <div className="flex items-center gap-space-sm">
                <div className="w-16 h-20 bg-surface-container-lowest rounded flex items-center justify-center overflow-hidden shrink-0">
                  {form.notesImage.trim() ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img className="w-full h-full object-cover" alt="Notalar rasmi" src={form.notesImage} loading="lazy" decoding="async" />
                  ) : (
                    <span className="material-symbols-outlined text-outline text-[22px]">spa</span>
                  )}
                </div>
                <div className="flex-1 space-y-2 min-w-0">
                  <input
                    className="w-full bg-surface-container-lowest px-space-md py-2 rounded font-body-md focus:outline-none"
                    value={form.notesImage}
                    onChange={(e) => setForm({ ...form, notesImage: e.target.value })}
                    placeholder="Notalar rasmi URL yoki pastdan fayl yuklang"
                  />
                  <label className="inline-flex items-center gap-2 px-space-md py-2 bg-surface-container text-on-surface rounded font-label-sm text-label-sm cursor-pointer hover:bg-surface-container-high transition-colors">
                    <span className="material-symbols-outlined text-[18px]">upload</span>
                    <span>{uploading ? "Yuklanmoqda…" : "Kompyuterdan rasm yuklash"}</span>
                    <input
                      className="hidden"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                      disabled={uploading}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) uploadImage(file, "notesImage");
                        e.target.value = "";
                      }}
                    />
                  </label>
                  <p className="font-label-sm text-label-sm text-outline">Saytda piramida bo'limida shu rasm ko'rinadi.</p>
                </div>
              </div>
            </div>
            <label className="block font-label-sm text-label-sm text-on-surface md:w-1/2 md:pr-space-sm">
              Jins
              <select
                className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="Ayollar">Ayollar</option>
                <option value="Erkaklar">Erkaklar</option>
                <option value="Unisex">Universal</option>
              </select>
            </label>

            <div className="space-y-space-sm">
              <p className="font-label-sm text-label-sm text-on-surface">
                Notalar <span className="text-error">*</span>
              </p>
              <NotePicker
                label="Bosh notalar"
                value={form.notesTop}
                options={NOTE_LIBRARY.top}
                onChange={(next) => setForm({ ...form, notesTop: next })}
              />
              <NotePicker
                label="Yurak notalar"
                value={form.notesMid}
                options={NOTE_LIBRARY.mid}
                onChange={(next) => setForm({ ...form, notesMid: next })}
              />
              <NotePicker
                label="Asos notalar"
                value={form.notesBase}
                options={NOTE_LIBRARY.base}
                onChange={(next) => setForm({ ...form, notesBase: next })}
              />
            </div>
            <label className="block font-label-sm text-label-sm text-on-surface">
              Tavsif
              <textarea
                className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded-lg font-body-md focus:outline-none"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Atir haqida qisqa yozing — mijoz saytda shu matnni o'qiydi."
              />
            </label>
            <div className="sticky bottom-0 bg-surface-container-lowest flex items-center justify-end gap-space-sm pt-space-sm pb-1 border-t border-outline-variant/30">
              <button type="button" onClick={() => setForm(null)} className="px-space-md py-2 rounded font-label-md text-label-md bg-surface-container">
                Bekor qilish
              </button>
              <button type="submit" value="close" disabled={busy} className="px-space-md py-2 rounded font-label-md text-label-md bg-primary text-on-primary disabled:opacity-60">
                {busy ? "Saqlanmoqda…" : "Saqlash"}
              </button>
              {!form.id ? (
                <button type="submit" value="again" disabled={busy} className="px-space-md py-2 rounded font-label-md text-label-md bg-secondary-container text-on-secondary-container disabled:opacity-60">
                  {busy ? "Saqlanmoqda…" : "Saqlash va yana"}
                </button>
              ) : null}
            </div>
          </form>
        </div>
      ) : null}
    </AdminShell>
  );
}
