import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductScreen from "@/components/shop/ProductScreen";
import { store } from "@/lib/store";
import { SITE_NAME, SITE_URL, absoluteUrl, jsonLd } from "@/lib/site";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

async function findProduct(slug: string) {
  return (await store.products()).find((p) => (p.slug === slug || p.id === slug) && p.status === "faol");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await findProduct(slug);
  if (!product) return { title: "Mahsulot topilmadi — XonAtir", robots: { index: false, follow: true } };

  const description = product.description.length > 160 ? `${product.description.slice(0, 157)}…` : product.description;
  const image = absoluteUrl(product.image);
  const path = `/mahsulot/${product.slug}`;

  return {
    title: `${product.name} — XonAtir`,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      title: `${product.name} — XonAtir`,
      description,
      url: path,
      siteName: SITE_NAME,
      images: [{ url: image, alt: `${product.name} flakoni` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} — XonAtir`,
      description,
      images: [image],
    },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const product = await findProduct(slug);
  if (!product) notFound();

  const productUrl = `${SITE_URL}/mahsulot/${product.slug}`;
  const inStock = product.stock > 0;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    image: [absoluteUrl(product.image)],
    url: productUrl,
    brand: { "@type": "Brand", name: SITE_NAME },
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
      seller: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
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
