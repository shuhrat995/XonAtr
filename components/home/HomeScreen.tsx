"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import HeroSection from "@/components/home/HeroSection";
import HeritageSection from "@/components/home/HeritageSection";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import ProductCard from "@/components/shop/ProductCard";
import QuickOrderDrawer from "@/components/shop/QuickOrderDrawer";
import type { Product, ProductsResponse } from "@/lib/types";

const PAGE_SIZE = 9;
const GENDERS = [
  { key: "all", label: "Barchasi" },
  { key: "ayollar", label: "Ayollar" },
  { key: "erkaklar", label: "Erkaklar" },
  { key: "universal", label: "Universal" },
];
const FAMILY_LABELS: Record<string, string> = {
  oud: "Sharqona & Oud",
  floral: "Gulli & Sitrus",
  woody: "Qahrabo & Yog'och",
  gourmand: "Niche Gourman",
  fresh: "Unisex Fresh",
};

export default function HomeScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [facets, setFacets] = useState<ProductsResponse["facets"] | null>(null);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [family, setFamily] = useState("all");
  const [gender, setGender] = useState("all");
  const [sort, setSort] = useState("default");
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [loading, setLoading] = useState(true);
  const [orderFor, setOrderFor] = useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const f = params.get("family");
    const s = params.get("sort");
    if (f) setFamily(f);
    if (s) setSort(s);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE), family, sort });
    if (gender !== "all") params.set("gender", gender);
    if (debounced) params.set("q", debounced);

    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then((data: ProductsResponse) => {
        if (cancelled) return;
        setProducts((prev) => {
          const base = page === 1 ? [] : prev;
          const seen = new Set(base.map((p) => p.id));
          return [...base, ...data.items.filter((p) => !seen.has(p.id))];
        });
        setFacets(data.facets);
        setTotal(data.total);
        setPages(data.pages);
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, family, gender, sort, debounced]);

  useEffect(() => {
    if (page === 1) return;
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [products, page]);

  const applyFilter = useCallback((next: { gender?: string; sort?: string }) => {
    setPage(1);
    if (next.gender !== undefined) setGender(next.gender);
    if (next.sort !== undefined) setSort(next.sort);
  }, []);

  const clearFamily = useCallback(() => {
    setFamily("all");
    setPage(1);
    const url = new URL(window.location.href);
    url.searchParams.delete("family");
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  const activeFamily = family !== "all" ? FAMILY_LABELS[family] ?? family : "";

  return (
    <>
      <SiteHeader />
      <main>
      <HeroSection />

      <section className="w-full bg-surface-container-low py-space-lg sticky top-20 z-40 shadow-sm transition-all duration-300" id="katalog-section">
        <div className="max-w-7xl mx-auto px-margin md:px-margin-desktop">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md">
            <div className="relative w-full sm:w-72">
              <span className="material-symbols-outlined absolute left-3 top-2.5 text-on-surface-variant text-[18px]">search</span>
              <input
                className="w-full pl-9 pr-3 py-1.5 bg-surface text-on-surface text-body-sm rounded-sm placeholder:text-on-surface-variant/50 focus:outline-none focus:bg-surface-container-lowest transition-colors"
                placeholder="Ifor, SKU yoki nota..."
                type="text"
                value={query}
                onChange={(e) => {
                  setPage(1);
                  setQuery(e.target.value);
                }}
              />
            </div>
            <div className="flex items-center gap-space-xs overflow-x-auto w-full md:w-auto scrollbar-none">
              <span className="font-label-caps text-label-caps uppercase tracking-wider text-outline shrink-0 mr-1">Jins:</span>
              {GENDERS.map((g) => (
                <button
                  key={g.key}
                  className={`px-space-sm py-1 rounded-full font-label-sm text-label-sm tracking-wider transition-colors shrink-0 ${
                    gender === g.key
                      ? "bg-secondary-container text-on-secondary-container"
                      : "text-on-surface-variant hover:text-on-surface hover:bg-surface"
                  }`}
                  type="button"
                  onClick={() => applyFilter({ gender: g.key })}
                >
                  {g.label}
                  {g.key !== "all" && facets ? (
                    <span className="ml-1 opacity-60">{facets.genders.find((x) => x.key === g.key)?.count ?? 0}</span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="w-full bg-surface py-space-xl" ref={gridRef}>
        <div className="max-w-7xl mx-auto px-margin md:px-margin-desktop">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-space-xl pb-space-sm border-b border-outline-variant/30">
            <div>
              <span className="font-label-caps text-label-caps uppercase text-tertiary tracking-[0.2em]">Kuzatuv &amp; Tanlov</span>
              <h2 className="font-headline-md text-headline-md text-on-surface">Asosiy Flakonlar To&apos;plami</h2>
              {activeFamily ? (
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-container px-3 py-1 font-label-sm text-label-sm text-on-secondary-container">
                    <span className="material-symbols-outlined text-[14px]">filter_alt</span>
                    Toifa: {activeFamily}
                  </span>
                  <button
                    type="button"
                    onClick={clearFamily}
                    className="inline-flex items-center gap-1 rounded-full border border-outline-variant/60 px-2.5 py-1 font-label-sm text-label-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
                  >
                    <span className="material-symbols-outlined text-[14px]">close</span>
                    Tozalash
                  </button>
                </div>
              ) : null}
            </div>
            <div className="flex items-center gap-space-md">
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-2 sm:mt-0">
                {loading && page === 1 ? "Yuklanmoqda…" : `Jami ${total} ta kompozitsiya`}
              </p>
              <select
                className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm rounded-sm px-2 py-1 focus:outline-none"
                value={sort}
                onChange={(e) => applyFilter({ sort: e.target.value })}
              >
                <option value="default">Standart</option>
                <option value="price-asc">Narx: arzon → qimmat</option>
                <option value="price-desc">Narx: qimmat → arzon</option>
                <option value="stock-asc">Qoldiq: kamdan</option>
                <option value="name">Nomi bo&apos;yicha</option>
              </select>
            </div>
          </div>

          {products.length === 0 && !loading ? (
            <div className="py-space-xl text-center">
              <p className="font-headline-sm text-headline-sm text-on-surface">Hech narsa topilmadi</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">Filtrlarni o&apos;zgartirib ko&apos;ring yoki boshqa nom bilan qidiring.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-desktop">
              {products.map((product) => (
                <ProductCard key={`${product.id}-${product.slug}`} product={product} onQuickOrder={setOrderFor} />
              ))}
            </div>
          )}

          {page < pages ? (
            <div className="mt-space-xl flex flex-col items-center gap-space-sm">
              <button
                className="px-space-lg py-3 bg-primary text-on-primary hover:bg-secondary transition-colors font-label-md text-label-md uppercase tracking-wider rounded-sm flex items-center gap-space-xs"
                type="button"
                disabled={loading}
                onClick={() => setPage((p) => p + 1)}
              >
                <span className="material-symbols-outlined text-[18px]">{loading ? "progress_activity" : "expand_more"}</span>
                <span>{loading ? "Yuklanmoqda…" : "Yana ko'rsatish"}</span>
              </button>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {products.length} / {total} ko&apos;rsatildi
              </span>
            </div>
          ) : null}
        </div>
      </section>

      <div id="biz-haqimizda">
        <HeritageSection />
      </div>
      </main>

      <SiteFooter />

      <QuickOrderDrawer
        product={orderFor}
        onClose={() => setOrderFor(null)}
        onPlaced={(code) => {
          setOrderFor(null);
          setToast(`Buyurtma qabul qilindi: ${code}. Yetkazib berish 24 soat ichida.`);
        }}
      />

      {toast ? (
        <div className="fixed bottom-6 right-6 z-[60] max-w-sm bg-inverse-surface text-inverse-on-surface px-space-lg py-space-md rounded-sm shadow-xl flex items-start gap-space-sm">
          <span className="material-symbols-outlined text-tertiary-fixed">check_circle</span>
          <div>
            <p className="font-label-md text-label-md">{toast}</p>
            <button className="font-label-sm text-label-sm underline mt-1" type="button" onClick={() => setToast(null)}>
              Yopish
            </button>
          </div>
        </div>
      ) : null}

    </>
  );
}
