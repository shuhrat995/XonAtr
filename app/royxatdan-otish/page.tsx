import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthScreen from "@/components/auth/AuthScreen";
import { getSessionUser } from "@/lib/account";
import { safeNext } from "@/lib/google";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ro'yxatdan o'tish — XonAtir",
  description: "XonAtir shaxsiy kabineti uchun hisob yarating.",
  robots: { index: false, follow: true },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getSessionUser();
  const { next } = await searchParams;
  const target = safeNext(next);
  if (user) redirect(target);
  return <AuthScreen mode="register" next={target} />;
}
