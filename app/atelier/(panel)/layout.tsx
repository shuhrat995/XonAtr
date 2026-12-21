import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { currentAdmin } from "@/lib/auth-server";
import { siteSettings } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await siteSettings();
  return {
    title: `Atelier — ${settings.shopName}`,
    robots: { index: false, follow: false, nocache: true },
  };
}

export default async function AtelierLayout({ children }: { children: ReactNode }) {
  const admin = await currentAdmin();
  if (!admin) redirect("/atelier/login");
  return children;
}
