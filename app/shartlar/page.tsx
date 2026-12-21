import type { Metadata } from "next";
import LegalScreen from "@/components/legal/LegalScreen";
import { legalDocuments } from "@/lib/legal";
import { siteSettings } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await siteSettings();
  const title = `Xizmat ko'rsatish shartlari — ${settings.shopName}`;
  return {
    title,
    description: settings.description,
    alternates: { canonical: "/shartlar" },
    openGraph: { title, description: settings.description, url: "/shartlar", siteName: settings.shopName, type: "website" },
  };
}

export default async function Page() {
  const settings = await siteSettings();
  return <LegalScreen doc={legalDocuments(settings).terms} settings={settings} />;
}
