import type { Metadata } from "next";
import CollectionsScreen from "@/components/shop/CollectionsScreen";
import { absoluteUrl, siteSettings } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await siteSettings();
  const title = `Atirlar kolleksiyasi — ${settings.shopName}`;
  const description = `${settings.shopName} kolleksiyasi: oud, gulli, yog'och, gourman va fresh atirlar. Har bir kompozitsiya uchun notalar, chidamlilik va hajm narxlari.`;
  const image = absoluteUrl(settings.logoUrl);
  return {
    title,
    description,
    alternates: { canonical: "/kolleksiyalar" },
    openGraph: {
      title,
      description,
      url: "/kolleksiyalar",
      siteName: settings.shopName,
      locale: "uz_UZ",
      type: "website",
      images: [{ url: image, alt: `${settings.shopName} kolleksiyasi` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default function Page() {
  return <CollectionsScreen />;
}
