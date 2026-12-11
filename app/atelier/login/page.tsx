import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminLoginScreen from "@/components/admin/AdminLoginScreen";
import { currentAdmin } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Atelier kirish — XonAtir",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const admin = await currentAdmin();
  if (admin) redirect("/atelier");
  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/atelier") ? next : "/atelier";
  return <AdminLoginScreen next={safeNext} />;
}
