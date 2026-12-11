export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://xonatir.uz").replace(/\/+$/, "");

export const SITE_NAME = "XonAtir";

export const SITE_TITLE = "XonAtir — mualliflik atirlar atelyesi";

export const SITE_DESCRIPTION =
  "XonAtir — Xorazmdagi mualliflik atirlar atelyesi. Oud, gulli, yog'och va fresh kompozitsiyalar, 50 va 100 ml hajmda, Xorazm viloyati bo'ylab yetkazib berish.";

export const SITE_CONTACTS = {
  phone: "+998974574646",
  email: "concierge@xonatir.uz",
  address: "Xorazm viloyati, Xonqa tumani, Sud binosi to'g'risi",
  telegram: "https://t.me/xonatir",
  instagram: "https://instagram.com/xonatir.parfum",
};

export function absoluteUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
