export type CustomerProfile = {
  name: string;
  phone: string;
  region?: string;
  district: string;
  street: string;
};

export const PROFILE_STORAGE_KEY = "atelier.profile.v1";

export const EMPTY_PROFILE: CustomerProfile = {
  name: "",
  phone: "+998",
  region: "",
  district: "",
  street: "",
};

export function readProfile(): CustomerProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<CustomerProfile> | null;
    if (!value || typeof value !== "object") return null;
    return {
      name: typeof value.name === "string" ? value.name : "",
      phone: typeof value.phone === "string" ? value.phone : EMPTY_PROFILE.phone,
      region: typeof value.region === "string" ? value.region : "",
      district: typeof value.district === "string" ? value.district : "",
      street: typeof value.street === "string" ? value.street : "",
    };
  } catch {
    return null;
  }
}

export function saveProfile(profile: CustomerProfile) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    /* localStorage mavjud bo'lmasa jim o'tkazamiz */
  }
}

export async function saveProfileRemote(profile: CustomerProfile & { note?: string; source?: string }): Promise<boolean> {
  try {
    const res = await fetch("/api/profiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    return res.ok;
  } catch {
    /* tarmoq xatosi lokal saqlashga ta'sir qilmaydi */
    return false;
  }
}

export function profileAddress(profile: CustomerProfile | null): string {
  if (!profile) return "";
  return [profile.district, profile.street].filter(Boolean).join(", ");
}
