import LegalScreen from "@/components/legal/LegalScreen";
import { LEGAL_DOCUMENTS } from "@/lib/legal";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Xizmat ko'rsatish shartlari — XonAtir",
};

export default async function Page() {
  return <LegalScreen doc={LEGAL_DOCUMENTS.terms} settings={await store.settings()} />;
}
