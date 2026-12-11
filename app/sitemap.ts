import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/kolleksiyalar`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/buyurtma`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/shartlar`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/maxfiylik`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/oferta`, changeFrequency: "yearly", priority: 0.3 },
  ];

  let products: MetadataRoute.Sitemap = [];
  try {
    products = (await store.products())
      .filter((product) => product.status === "faol")
      .map((product) => ({
        url: `${SITE_URL}/mahsulot/${product.slug}`,
        lastModified: product.createdAt,
        changeFrequency: "weekly",
        priority: 0.8,
      }));
  } catch {
    /* baza vaqtincha mavjud bo'lmasa statik sahifalar qaytariladi */
  }

  return [...staticPages, ...products];
}
