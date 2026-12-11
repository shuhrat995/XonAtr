import { slugify } from "@/lib/store";
import type { Product } from "@/lib/types";

export const FAMILY_NAMES: Record<string, string> = {
  oud: "Sharqona & Oud",
  floral: "Gulli & Sitrus",
  woody: "Qahrabo & Yog'och",
  gourmand: "Niche Gourman",
  fresh: "Unisex Fresh",
};

export const GENDERS = ["Ayollar", "Erkaklar", "Unisex"] as const;

export function normalizeGender(value: unknown, fallback: string): string | null {
  const raw = String(value ?? "").trim();
  if (!raw) return fallback;
  const lowered = raw.toLowerCase();
  const normalized = lowered === "universal" ? "Unisex" : (GENDERS as readonly string[]).find((gender) => gender.toLowerCase() === lowered);
  return normalized ?? null;
}

export function normalizeFamilyKey(value: unknown, fallback: string): string | null {
  const raw = String(value ?? "").trim();
  if (!raw) return fallback;
  return Object.prototype.hasOwnProperty.call(FAMILY_NAMES, raw) ? raw : null;
}

export function cleanText(value: unknown, max = 200) {
  return String(value ?? "").trim().slice(0, max);
}

export function parseWholeNumber(value: unknown, { min = 0, max = 1_000_000 } = {}) {
  if (value === null || value === undefined || typeof value === "boolean" || value === "") return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed < min || parsed > max) return null;
  return parsed;
}

export function computePrice50(price100: number) {
  const rounded = Math.round((price100 * 0.65) / 500) * 500;
  return Math.max(1, Math.min(price100 - 1, rounded));
}

export function parseMoney(value: unknown, { min = 0, max = 1_000_000_000 } = {}) {
  if (value === null || value === undefined || typeof value === "boolean" || value === "") return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return null;
  return Math.round(parsed);
}

export function uniqueSlug(name: string, products: Product[], excludeId?: string) {
  const base = slugify(name) || "atir";
  let slug = base;
  let suffix = 2;
  while (products.some((product) => product.slug === slug && product.id !== excludeId)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

export function nextProductId(products: Product[]) {
  const max = products.reduce((current, product) => {
    const numeric = Number(product.id.replace(/\D/g, ""));
    return Number.isFinite(numeric) ? Math.max(current, numeric) : current;
  }, 0);
  return `p${String(max + 1).padStart(4, "0")}`;
}

export function normalizeImage(value: unknown, fallback: string) {
  const image = cleanText(value, 500);
  if (!image) return fallback;
  if (image.startsWith("/images/") || image.startsWith("/api/uploads/") || /^https?:\/\/\S+$/i.test(image)) return image;
  return null;
}

export function parseNotes(value: unknown, fallback: string[]) {
  if (value === undefined) return fallback;
  const list = String(value ?? "")
    .split(",")
    .map((note) => note.trim())
    .filter(Boolean)
    .slice(0, 12)
    .map((note) => note.slice(0, 40));
  return list;
}
