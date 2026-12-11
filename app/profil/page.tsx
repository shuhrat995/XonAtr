import type { Metadata } from "next";
import ProfileScreen from "@/components/shop/ProfileScreen";

export const metadata: Metadata = {
  title: "Profil — XonAtir",
  robots: { index: false, follow: true },
};

export default function Page() {
  return <ProfileScreen />;
}
