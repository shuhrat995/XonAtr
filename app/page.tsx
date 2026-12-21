import type { Metadata } from "next";
import HomeScreen from "@/components/home/HomeScreen";
import { absoluteUrl, siteSettings } from "@/lib/site";
import { siteTitle } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await siteSettings();
  const title = siteTitle(settings);
  const image = absoluteUrl(settings.logoUrl);
  return {
    title,
    description: settings.description,
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description: settings.description,
      url: "/",
      siteName: settings.shopName,
      locale: "uz_UZ",
      type: "website",
      images: [{ url: image, alt: settings.shopName }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: settings.description,
      images: [image],
    },
  };
}

export default function Page() {
  return <HomeScreen />;
}
