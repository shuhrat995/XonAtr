import type { Metadata } from "next";
import LegalScreen from "@/components/legal/LegalScreen";
import { legalDocuments } from "@/lib/legal";
import { siteSettings } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await siteSettings();
  const title = `Maxfiylik siyosati — ${settings.shopName}`;
  return {
    title,
    description: settings.description,
    alternates: { canonical: "/maxfiylik" },
    openGraph: { title, description: settings.description, url: "/maxfiylik", siteName: settings.shopName, type: "website" },
  };
}

export default async function Page() {
  const settings = await siteSettings();
  return <LegalScreen doc={legalDocuments(settings).privacy} settings={settings} />;
}
