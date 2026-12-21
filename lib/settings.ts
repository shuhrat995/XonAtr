import { ALL_REGION_NAMES, isKnownRegion } from "@/lib/regions";
import type { SiteColors, SiteSettings } from "@/lib/types";

export const DEFAULT_COLORS: SiteColors = {
  primary: "#625c4a",
  secondary: "#675e41",
  tertiary: "#755718",
};

export const DEFAULT_SETTINGS: SiteSettings = {
  shopName: "Aura Parfum Demo",
  tagline: "Mualliflik atirlar atelyesi",
  description:
    "Aura Parfum — mualliflik atirlar atelyesi. Oud, gulli, yog'och va fresh kompozitsiyalar, 50 va 100 ml hajmda, O'zbekiston bo'ylab yetkazib berish.",
  logoUrl: "/images/logo.png",
  faviconUrl: "/images/favicon.svg",
  colors: { ...DEFAULT_COLORS },
  phone: "+998 71 200 00 00",
  email: "hello@example.com",
  address: "Toshkent shahri, Amir Temur ko'chasi, 1-uy",
  hours: "Dushanba–Shanba, 09:00–20:00",
  telegram: "",
  instagram: "",
  regions: [...ALL_REGION_NAMES],
  wholesaleEnabled: false,
};

const HEX = /^#[0-9a-f]{6}$/i;

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX.test(value.trim());
}

export function normalizeHex(value: unknown, fallback: string): string {
  const raw = String(value ?? "").trim();
  return HEX.test(raw) ? raw.toLowerCase() : fallback;
}

export function normalizeAssetUrl(value: unknown, fallback: string): string {
  const raw = String(value ?? "").trim().slice(0, 500);
  if (!raw) return fallback;
  if (raw.startsWith("/") || /^https?:\/\/\S+$/i.test(raw)) return raw;
  return fallback;
}

export function normalizeRegions(value: unknown): string[] {
  if (!Array.isArray(value)) return [...ALL_REGION_NAMES];
  const list = [...new Set(value.filter(isKnownRegion))];
  return list.length ? list : [...ALL_REGION_NAMES];
}

export function normalizeSettings(input: unknown): SiteSettings {
  const raw = (input && typeof input === "object" ? input : {}) as Partial<SiteSettings> & {
    colors?: Partial<SiteColors>;
  };
  const colors = (raw.colors ?? {}) as Partial<SiteColors>;
  return {
    shopName: String(raw.shopName ?? DEFAULT_SETTINGS.shopName).trim().slice(0, 80) || DEFAULT_SETTINGS.shopName,
    tagline: String(raw.tagline ?? DEFAULT_SETTINGS.tagline).trim().slice(0, 160) || DEFAULT_SETTINGS.tagline,
    description:
      String(raw.description ?? DEFAULT_SETTINGS.description).trim().slice(0, 600) || DEFAULT_SETTINGS.description,
    logoUrl: normalizeAssetUrl(raw.logoUrl, DEFAULT_SETTINGS.logoUrl),
    faviconUrl: normalizeAssetUrl(raw.faviconUrl, DEFAULT_SETTINGS.faviconUrl),
    colors: {
      primary: normalizeHex(colors.primary, DEFAULT_SETTINGS.colors.primary),
      secondary: normalizeHex(colors.secondary, DEFAULT_SETTINGS.colors.secondary),
      tertiary: normalizeHex(colors.tertiary, DEFAULT_SETTINGS.colors.tertiary),
    },
    phone: String(raw.phone ?? DEFAULT_SETTINGS.phone).trim().slice(0, 40) || DEFAULT_SETTINGS.phone,
    email: String(raw.email ?? DEFAULT_SETTINGS.email).trim().slice(0, 120) || DEFAULT_SETTINGS.email,
    address: String(raw.address ?? DEFAULT_SETTINGS.address).trim().slice(0, 240) || DEFAULT_SETTINGS.address,
    hours: String(raw.hours ?? DEFAULT_SETTINGS.hours).trim().slice(0, 120),
    telegram: String(raw.telegram ?? "").trim().slice(0, 120),
    instagram: String(raw.instagram ?? "").trim().slice(0, 120),
    regions: normalizeRegions(raw.regions),
    wholesaleEnabled: raw.wholesaleEnabled === true,
  };
}

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true" || process.env.NEXT_PUBLIC_DEMO_MODE === "true";
}

export function hexToRgbChannels(hex: string, fallback = DEFAULT_COLORS.primary): string {
  const value = normalizeHex(hex, fallback).slice(1);
  return `${parseInt(value.slice(0, 2), 16)} ${parseInt(value.slice(2, 4), 16)} ${parseInt(value.slice(4, 6), 16)}`;
}

/** `:root` uchun CSS o'zgaruvchilari. Tailwind ranglari shu o'zgaruvchilardan oladi. */
export function themeCss(colors: SiteColors): string {
  const primary = normalizeHex(colors.primary, DEFAULT_COLORS.primary);
  const secondary = normalizeHex(colors.secondary, DEFAULT_COLORS.secondary);
  const tertiary = normalizeHex(colors.tertiary, DEFAULT_COLORS.tertiary);
  return [
    `--color-primary:${primary}`,
    `--color-primary-rgb:${hexToRgbChannels(primary)}`,
    `--color-secondary:${secondary}`,
    `--color-secondary-rgb:${hexToRgbChannels(secondary, DEFAULT_COLORS.secondary)}`,
    `--color-tertiary:${tertiary}`,
    `--color-tertiary-rgb:${hexToRgbChannels(tertiary, DEFAULT_COLORS.tertiary)}`,
  ].join(";");
}

export function siteTitle(settings: SiteSettings): string {
  return `${settings.shopName} — ${settings.tagline}`;
}
