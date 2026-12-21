"use client";

import Link from "next/link";
import { priceUzs } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function ProductCard({
  product,
  onQuickOrder,
}: {
  product: Product;
  onQuickOrder: (product: Product) => void;
}) {
  const chips = Array.from(new Set([...product.notes.top.slice(0, 1), ...product.notes.mid.slice(0, 2)]));
  const unavailable = product.stock === 0 || product.stockStatus === "out_of_stock";

  return (
    <article className="group bg-surface-container-lowest rounded-sm overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow duration-300">
      <div className="relative bg-surface-container-low p-space-lg flex flex-col items-center justify-center min-h-[340px]">
        {product.badge ? (
          <div
            className={`absolute top-space-md left-space-md flex items-center gap-1 px-2.5 py-1 rounded-full font-label-caps text-label-caps uppercase tracking-wider shadow-sm ${
              product.stock < 10 ? "bg-error-container text-on-error-container" : "bg-tertiary-fixed text-on-tertiary-fixed"
            }`}
          >
            <span className="material-symbols-outlined text-[14px]">{product.stock < 10 ? "warning" : "workspace_premium"}</span>
            <span>{product.badge}</span>
          </div>
        ) : null}
        <span className="absolute top-space-md right-space-md font-label-sm text-label-sm text-on-surface-variant bg-surface-container-lowest/80 px-2 py-0.5 rounded-sm">
          {product.volumes[1]?.ml ?? product.volumes[0]?.ml ?? 100} ml
        </span>
        <Link href={`/mahsulot/${product.slug}`} className="relative w-48 h-64 p-2 flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={`${product.name} flakoni`}
            className="w-full h-full object-contain media-blend transform group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            decoding="async"
            src={product.image}
          />
        </Link>
      </div>
      <div className="p-space-lg flex flex-col flex-grow justify-between">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="font-label-caps text-label-caps text-tertiary tracking-wider uppercase">{product.family}</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              {product.gender === "Unisex" ? "Universal" : product.gender}
            </span>
          </div>
          <Link href={`/mahsulot/${product.slug}`}>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-space-xs font-normal hover:text-primary transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md line-clamp-2">{product.description}</p>
          <div className="flex flex-wrap gap-1 mb-space-lg">
            {chips.map((chip) => (
              <span key={chip} className="px-2 py-0.5 bg-surface text-on-surface-variant font-label-sm text-label-sm rounded-sm">
                {chip}
              </span>
            ))}
          </div>
        </div>
        <div className="pt-space-md border-t border-surface-container space-y-space-sm">
          <div>
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase block">Narxi</span>
            <span className="font-headline-sm text-headline-sm text-tertiary font-normal">
              {priceUzs(product.volumes[1]?.price ?? product.price)}
            </span>
            <span className="block font-label-sm text-label-sm text-on-surface-variant mt-1">
              {unavailable ? "Tugagan" : `Qoldiq: ${product.stock} ta`} · {product.sku}
            </span>
          </div>
          <button
            className="w-full px-space-md py-2.5 bg-primary text-on-primary hover:bg-secondary transition-colors font-label-sm text-label-sm uppercase tracking-wider rounded-sm flex items-center justify-center gap-1 shadow-sm disabled:opacity-50 whitespace-nowrap"
            type="button"
            disabled={unavailable}
            onClick={() => onQuickOrder(product)}
          >
            <span className="material-symbols-outlined text-[16px]">shopping_bag</span>
            <span>{unavailable ? "Qoldiqda yo'q" : "Tezkor buyurtma"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
