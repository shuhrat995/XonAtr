import { cache } from "react";
import { normalizeSettings } from "@/lib/settings";
import { store } from "@/lib/store";
import type { SiteSettings } from "@/lib/types";

const VERCEL_HOST = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const VERCEL_URL = VERCEL_HOST
  ? (/^https?:\/\//i.test(VERCEL_HOST) ? VERCEL_HOST : `https://${VERCEL_HOST}`)
  : "";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || VERCEL_URL || "http://localhost:3000").replace(/\/+$/, "");

/** Brend sozlamalari bazadan olinadi. */
export const siteSettings = cache(async (): Promise<SiteSettings> => {
  return normalizeSettings(await store.settings());
});

export function absoluteUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
