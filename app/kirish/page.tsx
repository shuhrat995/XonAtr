import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthScreen from "@/components/auth/AuthScreen";
import { getSessionUser } from "@/lib/account";
import { safeNext } from "@/lib/google";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kirish — XonAtir",
  description: "XonAtir shaxsiy kabinetiga email, parol yoki Google hisobi bilan kiring.",
  robots: { index: false, follow: true },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getSessionUser();
  const { next } = await searchParams;
  const target = safeNext(next);
  if (user) redirect(target);
  return <AuthScreen mode="login" next={target} />;
}
