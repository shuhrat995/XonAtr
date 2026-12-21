import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductScreen from "@/components/shop/ProductScreen";
import { store } from "@/lib/store";
import { SITE_URL, absoluteUrl, jsonLd, siteSettings } from "@/lib/site";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

async function findProduct(slug: string) {
  return (await store.products()).find((p) => (p.slug === slug || p.id === slug) && p.status === "faol");
}

function isInStock(product: { stock: number; stockStatus?: string }) {
  return product.stock > 0 && product.stockStatus !== "out_of_stock";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [product, settings] = await Promise.all([findProduct(slug), siteSettings()]);
  if (!product) {
    return { title: `Mahsulot topilmadi — ${settings.shopName}`, robots: { index: false, follow: true } };
  }

  const description = product.description.length > 160 ? `${product.description.slice(0, 157)}…` : product.description;
  const image = absoluteUrl(product.image);
  const path = `/mahsulot/${product.slug}`;
  const title = `${product.name} — ${settings.shopName}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      title,
      description,
      url: path,
      siteName: settings.shopName,
      images: [{ url: image, alt: `${product.name} flakoni` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([findProduct(slug), siteSettings()]);
  if (!product) notFound();

  const productUrl = `${SITE_URL}/mahsulot/${product.slug}`;
  const inStock = isInStock(product);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    image: [absoluteUrl(product.image)],
    url: productUrl,
    brand: { "@type": "Brand", name: product.brand || settings.shopName },
    category: product.family,
    additionalProperty: product.longevityHours
      ? [
          {
            "@type": "PropertyValue",
            name: "Chidamlilik",
            value: `${product.longevityHours} soatgacha`,
          },
        ]
      : [],
    offers: product.volumes.map((volume) => ({
      "@type": "Offer",
      url: productUrl,
      name: `${product.name} ${volume.ml} ml`,
      price: volume.price,
      priceCurrency: "UZS",
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: settings.shopName, url: SITE_URL },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Bosh sahifa", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Kolleksiyalar", item: `${SITE_URL}/kolleksiyalar` },
      { "@type": "ListItem", position: 3, name: product.name, item: productUrl },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(productJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd) }} />
      <ProductScreen product={product} />
    </>
  );
}
