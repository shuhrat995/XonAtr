import type { Metadata } from "next";
import HomeScreen from "@/components/home/HomeScreen";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: "XonAtir",
    locale: "uz_UZ",
    type: "website",
    images: [{ url: "/images/products/img/ombre-nomade.webp", alt: "XonAtir atirlar kolleksiyasi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/images/products/img/ombre-nomade.webp"],
  },
};

export default function Page() {
  return <HomeScreen />;
}
