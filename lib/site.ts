import { DEFAULT_SETTINGS } from "@/lib/settings-schema";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export const SITE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || DEFAULT_SETTINGS.storeName;

export const SITE_TITLE = `${SITE_NAME} — ${DEFAULT_SETTINGS.tagline}`;

export const SITE_DESCRIPTION = DEFAULT_SETTINGS.description;

export const SITE_CONTACTS = {
  phone: DEFAULT_SETTINGS.phone,
  email: DEFAULT_SETTINGS.email,
  address: DEFAULT_SETTINGS.address,
  telegram: DEFAULT_SETTINGS.telegram,
  instagram: DEFAULT_SETTINGS.instagram,
};

export function absoluteUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
