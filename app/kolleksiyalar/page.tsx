import type { Metadata } from "next";
import CollectionsScreen from "@/components/shop/CollectionsScreen";

const title = "Atirlar kolleksiyasi — XonAtir";
const description =
  "XonAtir kolleksiyasi: oud, gulli, yog'och, gourman va fresh atirlar. Har bir kompozitsiya uchun notalar, chidamlilik va 50/100 ml narxlar.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/kolleksiyalar" },
  openGraph: {
    title,
    description,
    url: "/kolleksiyalar",
    siteName: "XonAtir",
    locale: "uz_UZ",
    type: "website",
    images: [{ url: "/images/products/img/ombre-nomade.webp", alt: "XonAtir atirlar kolleksiyasi" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/products/img/ombre-nomade.webp"],
  },
};

export default function Page() {
  return <CollectionsScreen />;
}
