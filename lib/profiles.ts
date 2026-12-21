import { ALL_CITY_NAMES, regionOfCity } from "@/lib/regions";
import { saveProfileRecord, store } from "@/lib/store";
import type { CustomerProfileRecord, Order } from "@/lib/types";

export function phoneKey(phone: string) {
  return phone.replace(/\D/g, "");
}

type ProfileInput = {
  name?: string;
  phone: string;
  region?: string;
  district?: string;
  street?: string;
  note?: string;
  source?: string;
};

export async function upsertProfile(input: ProfileInput): Promise<CustomerProfileRecord | null> {
  const digits = phoneKey(input.phone);
  if (digits.length < 9 || digits.length > 15) return null;

  const list = await store.profiles();
  const existing = list.find((profile) => profile.id === digits) ?? null;
  const now = new Date().toISOString();

  const incomingStreet = input.street?.trim() ?? "";
  const [firstPart, ...restParts] = incomingStreet.split(",");
  const firstToken = firstPart.trim().toLowerCase();
  const matchedDistrict = firstToken
    ? ALL_CITY_NAMES.find((district) => {
        const candidate = district.toLowerCase();
        return candidate === firstToken || candidate.startsWith(firstToken) || firstToken.startsWith(candidate);
      })
    : undefined;

  const explicitDistrict = input.district?.trim() ?? "";
  const district = (explicitDistrict || matchedDistrict || "").slice(0, 80);
  const street =
    !explicitDistrict && matchedDistrict && restParts.length
      ? restParts.join(", ").trim()
      : incomingStreet;
  const region = (
    input.region?.trim() ||
    regionOfCity(district) ||
    regionOfCity(existing?.district ?? "") ||
    existing?.region ||
    ""
  ).slice(0, 80);

  const record: CustomerProfileRecord = {
    id: digits,
    name: input.name?.trim().slice(0, 80) || existing?.name || "",
    phone: input.phone.trim().slice(0, 30) || existing?.phone || "",
    region: region || existing?.region,
    district: district || existing?.district || "",
    street: street.slice(0, 300) || existing?.street || "",
    note: input.note?.trim().slice(0, 500) || existing?.note || "",
    source: input.source?.trim().slice(0, 120) || existing?.source || "Sayt",
    orders: existing?.orders ?? 0,
    totalSpent: existing?.totalSpent ?? 0,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };

  await saveProfileRecord(record);
  return record;
}

export function profileStats(orders: Order[]) {
  const stats = new Map<string, { orders: number; totalSpent: number }>();
  for (const order of orders) {
    if (order.status === "bekor") continue;
    const key = phoneKey(order.customer.phone);
    if (!key) continue;
    const current = stats.get(key) ?? { orders: 0, totalSpent: 0 };
    current.orders += 1;
    current.totalSpent += order.total;
    stats.set(key, current);
  }
  return stats;
}
