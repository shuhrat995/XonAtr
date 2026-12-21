import type { Metadata } from "next";
import ProfileScreen from "@/components/shop/ProfileScreen";
import { siteSettings } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await siteSettings();
  return {
    title: `Profil — ${settings.shopName}`,
    robots: { index: false, follow: true },
  };
}

export default function Page() {
  return <ProfileScreen />;
}
