import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthScreen from "@/components/auth/AuthScreen";
import { getSessionUser } from "@/lib/account";
import { safeNext } from "@/lib/google";
import { siteSettings } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await siteSettings();
  return {
    title: `Kirish — ${settings.shopName}`,
    description: `${settings.shopName} shaxsiy kabinetiga email, parol yoki Google hisobi bilan kiring.`,
    robots: { index: false, follow: true },
  };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getSessionUser();
  const { next } = await searchParams;
  const target = safeNext(next);
  if (user) redirect(target);
  return <AuthScreen mode="login" next={target} />;
}
