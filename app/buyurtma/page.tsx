import type { Metadata } from "next";
import CheckoutScreen from "@/components/shop/CheckoutScreen";
import { siteSettings } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await siteSettings();
  return {
    title: `Buyurtma berish — ${settings.shopName}`,
    description: `${settings.shopName} buyurtmasini rasmiylashtirish: yetkazib berish manzili va aloqa ma'lumotlari.`,
    alternates: { canonical: "/buyurtma" },
    robots: { index: false, follow: true },
  };
}

export default function Page() {
  return <CheckoutScreen />;
}
