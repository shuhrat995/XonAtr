import type { Metadata } from "next";
import CheckoutScreen from "@/components/shop/CheckoutScreen";

export const metadata: Metadata = {
  title: "Buyurtma berish — XonAtir",
  description: "XonAtir buyurtmasini rasmiylashtirish: yetkazib berish manzili va aloqa ma'lumotlari.",
  alternates: { canonical: "/buyurtma" },
  robots: { index: false, follow: true },
};

export default function Page() {
  return <CheckoutScreen />;
}
