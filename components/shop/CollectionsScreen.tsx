"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import { priceUzs } from "@/lib/format";
import type { Product, ProductsResponse } from "@/lib/types";

const FAMILY_COPY: Record<string, { tagline: string; text: string }> = {
  oud: {
    tagline: "Imperial Sharq Kolleksiyasi",
    text: "Asrlar bo‘yi saroylarda tutatilgan qimmatbaho oud yog‘ochi, zafaron va issiq ambra. Har bir flakon sharqona hashamatning zamonaviy talqini.",
  },
  floral: {
    tagline: "Bahoriy Gul va Sitrus Uyg‘unligi",
    text: "Damashq atirguli, neroli va sitrus po‘stlog‘ining tonggi shabadasi. Yengil, nafis va quyoshli kayfiyat uchun yaratilgan to‘plam.",
  },
  woody: {
    tagline: "Qahrabo va Yog‘och Chuqurligi",
    text: "Sandal daraxti, kedr va vetiverning issiq uyg‘unligi. Kechki uchrashuvlar va sovuq mavsum uchun hashamatli tanlov.",
  },
  gourmand: {
    tagline: "Niche Gourman Atelyesi",
    text: "Burbon vanili, tonka fasuli va qahva. Shirinlikka o‘xshash, lekin hashamatli va uzoq saqlanuvchi gourman kompozitsiyalar.",
  },
  fresh: {
    tagline: "Unisex Fresh Kundalik Tanlov",
    text: "Yashil choy, yuzu va oq mushk. Ofis, sayohat va issiq kunlar uchun toza, tetik va universal iforlar.",
  },
};

export default function CollectionsScreen() {
  const [families, setFamilies] = useState<ProductsResponse["facets"]["families"]>([]);
  const [previews, setPreviews] = useState<Record<string, Product[]>>({});
  const [totalProducts, setTotalProducts] = useState(0);

  useEffect(() => {
    fetch("/api/products?limit=1")
      .then((r) => r.json())
      .then((data: ProductsResponse) => {
        setFamilies(data.facets.families);
        setTotalProducts(data.total);
        return Promise.all(
          data.facets.families.map((f) =>
            fetch(`/api/products?family=${f.key}&limit=3`)
              .then((r) => r.json())
              .then((res: ProductsResponse) => [f.key, res.items] as const),
          ),
        );
      })
      .then((entries) => {
        if (entries) setPreviews(Object.fromEntries(entries));
      })
      .catch(() => undefined);
  }, []);

  return (
    <>
      <SiteHeader />
      <main className="w-full pt-20 bg-surface min-h-screen">
        <section className="w-full bg-surface-container-low py-space-xl">
          <div className="max-w-7xl mx-auto px-margin md:px-margin-desktop text-center space-y-space-sm">
            <span className="font-label-caps text-label-caps uppercase tracking-[0.2em] text-tertiary">Mualliflik To&apos;plamlari</span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface font-normal max-w-3xl mx-auto">
              Eksklyuziv Kolleksiyalar — Har bir hid alohida san&apos;at asari
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl mx-auto">
              {totalProducts} ta mualliflik kompozitsiyasi besh yo&apos;nalishga bo&apos;lingan. Har bir to&apos;plam muayyan kayfiyat va mavsum uchun yaratilgan.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-margin md:px-margin-desktop py-space-xl space-y-space-xl">
          {families.map((family, index) => {
            const copy = FAMILY_COPY[family.key] ?? { tagline: family.name, text: "" };
            const items = previews[family.key] ?? [];
            const cover = items[0]?.image;
            return (
              <article key={family.key} className="bg-surface-container-lowest rounded-sm shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                <div className={`lg:col-span-5 relative min-h-[320px] bg-surface-container-low ${index % 2 === 1 ? "lg:order-2" : ""}`}>
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="absolute inset-0 w-full h-full object-contain p-space-lg media-blend" alt={family.name} src={cover} loading="lazy" decoding="async" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-secondary-container via-surface-container to-tertiary-fixed/50" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/40 via-transparent to-transparent" />
                  <span className="absolute top-space-md left-space-md bg-surface-container-lowest/90 backdrop-blur-sm px-space-sm py-1 font-label-caps text-label-caps uppercase tracking-wider rounded">
                    {family.count} ta flakon
                  </span>
                </div>
                <div className="lg:col-span-7 p-space-lg md:p-space-xl space-y-space-md">
                  <div>
                    <span className="font-label-caps text-label-caps uppercase tracking-[0.2em] text-tertiary">{copy.tagline}</span>
                    <h2 className="font-headline-md text-headline-md text-on-surface">{family.name}</h2>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-2">{copy.text}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-space-sm">
                    {items.map((product) => (
                      <Link key={product.id} href={`/mahsulot/${product.slug}`} className="group bg-surface-container-low rounded-sm p-space-sm">
                        <div className="aspect-[4/5] flex items-center justify-center overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img className="w-full h-full object-contain media-blend group-hover:scale-105 transition-transform duration-500" alt={product.name} src={product.image} loading="lazy" decoding="async" />
                        </div>
                        <p className="font-title-editorial text-title-editorial text-on-surface truncate mt-1">{product.name}</p>
                        <p className="font-label-sm text-label-sm text-outline">{priceUzs(product.volumes[1]?.price ?? product.price)}</p>
                      </Link>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-space-sm">
                    <Link
                      className="px-space-lg py-3 bg-primary text-on-primary hover:bg-secondary transition-colors font-label-md text-label-md uppercase tracking-wider rounded-sm"
                      href={`/?family=${family.key}`}
                    >
                      Kolleksiyani ko&apos;rish
                    </Link>
                    <Link
                      className="px-space-lg py-3 bg-surface-container text-on-surface hover:bg-secondary-container transition-colors font-label-md text-label-md uppercase tracking-wider rounded-sm"
                      href={`/?family=${family.key}&sort=price-asc`}
                    >
                      Narx bo&apos;yicha
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
          {families.length === 0 ? <p className="font-body-sm text-body-sm text-on-surface-variant">Kolleksiyalar yuklanmoqda…</p> : null}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
