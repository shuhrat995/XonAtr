import { ALL_REGION_NAMES } from "@/lib/regions";
import type { SiteSettings } from "@/lib/types";

export const DEFAULT_SETTINGS: SiteSettings = {
  storeName: "Aura Parfum Demo",
  tagline: "Mualliflik va nish atirlar do'koni",
  description:
    "Oud, gulli, yog'och, gourman va fresh kompozitsiyalar. Qulay narxlar, tezkor yetkazib berish va individual maslahat.",
  logoUrl: "",
  faviconUrl: "/icon.svg",
  primaryColor: "#625c4a",
  secondaryColor: "#675e41",
  accentColor: "#755718",
  phone: "+998 90 000 00 00",
  email: "info@example.com",
  address: "Toshkent shahri, Markaziy ko'cha, 1-uy",
  hours: "Har kuni, 09:00–21:00",
  telegram: "",
  instagram: "",
  deliveryText: "O'zbekiston bo'ylab yetkazib berish",
  deliveryNote: "Buyurtmalar kelishuv asosida kuryer yoki pochta orqali yetkaziladi.",
  enabledRegions: ALL_REGION_NAMES,
  showWholesalePrice: false,
  requireAuth: false,
};

export function isValidHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

export function normalizeHexColor(value: unknown, fallback: string): string {
  const raw = String(value ?? "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) return raw.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(raw)) {
    const r = raw[1];
    const g = raw[2];
    const b = raw[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

/** Converts "#rrggbb" into "r g b" triplet for Tailwind CSS variable opacity support. */
export function hexToRgbTriplet(hex: string, fallback = "98 92 74"): string {
  const normalized = normalizeHexColor(hex, "");
  if (!normalized) return fallback;
  const r = Number.parseInt(normalized.slice(1, 3), 16);
  const g = Number.parseInt(normalized.slice(3, 5), 16);
  const b = Number.parseInt(normalized.slice(5, 7), 16);
  if (![r, g, b].every(Number.isFinite)) return fallback;
  return `${r} ${g} ${b}`;
}

export function normalizeSafeUrl(value: unknown, fallback = ""): string {
  const raw = String(value ?? "").trim().slice(0, 500);
  if (!raw) return "";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  if (/^https?:\/\/\S+$/i.test(raw)) return raw;
  return fallback;
}

export function socialHref(value: string, base: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${base}/${trimmed.replace(/^@/, "")}`;
}

export function normalizeSettings(input: Partial<SiteSettings> | null | undefined): SiteSettings {
  const src = input && typeof input === "object" ? input : {};
  const clean = (value: unknown, fallback: string, max = 200) => {
    const str = String(value ?? "").trim().slice(0, max);
    return str || fallback;
  };
  const cleanOptional = (value: unknown, max = 200) => String(value ?? "").trim().slice(0, max);

  const validRegions = new Set(ALL_REGION_NAMES);
  const regions = Array.isArray(src.enabledRegions)
    ? [...new Set(src.enabledRegions.map((item) => String(item ?? "").trim()).filter((item) => validRegions.has(item)))]
    : DEFAULT_SETTINGS.enabledRegions;

  return {
    storeName: clean(src.storeName, DEFAULT_SETTINGS.storeName, 80),
    tagline: cleanOptional(src.tagline ?? DEFAULT_SETTINGS.tagline, 120),
    description: clean(src.description, DEFAULT_SETTINGS.description, 400),
    logoUrl: normalizeSafeUrl(src.logoUrl, ""),
    faviconUrl: normalizeSafeUrl(src.faviconUrl, DEFAULT_SETTINGS.faviconUrl) || DEFAULT_SETTINGS.faviconUrl,
    primaryColor: normalizeHexColor(src.primaryColor, DEFAULT_SETTINGS.primaryColor),
    secondaryColor: normalizeHexColor(src.secondaryColor, DEFAULT_SETTINGS.secondaryColor),
    accentColor: normalizeHexColor(src.accentColor, DEFAULT_SETTINGS.accentColor),
    phone: clean(src.phone, DEFAULT_SETTINGS.phone, 40),
    email: clean(src.email, DEFAULT_SETTINGS.email, 80),
    address: clean(src.address, DEFAULT_SETTINGS.address, 200),
    hours: cleanOptional(src.hours ?? DEFAULT_SETTINGS.hours, 100),
    telegram: cleanOptional(src.telegram ?? "", 120),
    instagram: cleanOptional(src.instagram ?? "", 120),
    deliveryText: clean(src.deliveryText, DEFAULT_SETTINGS.deliveryText, 120),
    deliveryNote: cleanOptional(src.deliveryNote ?? DEFAULT_SETTINGS.deliveryNote, 240),
    enabledRegions: regions.length > 0 ? regions : DEFAULT_SETTINGS.enabledRegions,
    showWholesalePrice: Boolean(src.showWholesalePrice),
    requireAuth: Boolean(src.requireAuth),
  };
}
