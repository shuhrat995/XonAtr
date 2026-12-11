import LegalScreen from "@/components/legal/LegalScreen";
import { LEGAL_DOCUMENTS } from "@/lib/legal";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Ommaviy oferta — XonAtir",
};

export default async function Page() {
  return <LegalScreen doc={LEGAL_DOCUMENTS.offer} settings={await store.settings()} />;
}
