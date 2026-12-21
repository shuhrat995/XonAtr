import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/auth-server";
import { ALL_REGION_NAMES, isKnownRegion } from "@/lib/regions";
import { demoReadOnly, forbidden, isSameOrigin } from "@/lib/security";
import { DEFAULT_SETTINGS, isDemoMode, isHexColor, normalizeSettings } from "@/lib/settings";
import { store } from "@/lib/store";
import type { SiteSettingsResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

function clean(value: unknown, max: number) {
  return String(value ?? "").trim().slice(0, max);
}

function validAsset(value: unknown) {
  const raw = clean(value, 500);
  if (!raw) return null;
  if (raw.startsWith("/") || /^https?:\/\/\S+$/i.test(raw)) return raw;
  return null;
}

export async function GET() {
  const settings = await store.settings();
  const payload: SiteSettingsResponse = { ...settings, demoMode: isDemoMode() };
  return NextResponse.json(payload, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  if (!isSameOrigin(request)) return forbidden();
  if (isDemoMode()) return demoReadOnly();
  if (!(await currentAdmin())) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Ma'lumot yuborilmadi" }, { status: 400 });
  }

  const shopName = clean(body.shopName, 80);
  if (shopName.length < 2) return NextResponse.json({ error: "Do'kon nomi kiritilishi shart" }, { status: 400 });
  const tagline = clean(body.tagline, 160);
  if (tagline.length < 2) return NextResponse.json({ error: "Shior (tagline) kiritilishi shart" }, { status: 400 });
  const description = clean(body.description, 600);
  if (description.length < 10) {
    return NextResponse.json({ error: "Sayt tavsifi kamida 10 belgidan iborat bo'lishi kerak" }, { status: 400 });
  }

  const logoUrl = validAsset(body.logoUrl);
  if (body.logoUrl !== undefined && body.logoUrl !== "" && !logoUrl) {
    return NextResponse.json({ error: "Logotip manzili noto'g'ri" }, { status: 400 });
  }
  const faviconUrl = validAsset(body.faviconUrl);
  if (body.faviconUrl !== undefined && body.faviconUrl !== "" && !faviconUrl) {
    return NextResponse.json({ error: "Favicon manzili noto'g'ri" }, { status: 400 });
  }

  const colors = (body.colors ?? {}) as Record<string, unknown>;
  for (const key of ["primary", "secondary", "tertiary"] as const) {
    if (colors[key] !== undefined && !isHexColor(colors[key])) {
      return NextResponse.json({ error: `${key} rangi #RRGGBB ko'rinishida bo'lishi kerak` }, { status: 400 });
    }
  }

  const phone = clean(body.phone, 40);
  const phoneDigits = phone.replace(/\D/g, "");
  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    return NextResponse.json({ error: "Telefon raqami noto'g'ri" }, { status: 400 });
  }
  const email = clean(body.email, 120);
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Email manzili noto'g'ri" }, { status: 400 });
  }
  const address = clean(body.address, 240);
  if (!address) return NextResponse.json({ error: "Manzil kiritilishi shart" }, { status: 400 });

  let regions = [...ALL_REGION_NAMES];
  if (Array.isArray(body.regions)) {
    const filtered = (body.regions as unknown[]).filter((region): region is string => isKnownRegion(region));
    regions = [...new Set(filtered)];
    if (regions.length === 0) {
      return NextResponse.json({ error: "Kamida bitta yetkazib berish viloyati tanlanishi kerak" }, { status: 400 });
    }
  }

  const next = normalizeSettings({
    shopName,
    tagline,
    description,
    logoUrl: logoUrl ?? DEFAULT_SETTINGS.logoUrl,
    faviconUrl: faviconUrl ?? DEFAULT_SETTINGS.faviconUrl,
    colors: {
      primary: colors.primary ?? DEFAULT_SETTINGS.colors.primary,
      secondary: colors.secondary ?? DEFAULT_SETTINGS.colors.secondary,
      tertiary: colors.tertiary ?? DEFAULT_SETTINGS.colors.tertiary,
    },
    phone,
    email,
    address,
    hours: clean(body.hours, 120),
    telegram: clean(body.telegram, 120),
    instagram: clean(body.instagram, 120),
    regions,
    wholesaleEnabled: body.wholesaleEnabled === true,
  });

  const saved = await store.saveSettings(next);
  const payload: SiteSettingsResponse = { ...saved, demoMode: isDemoMode() };
  return NextResponse.json(payload, { headers: { "Cache-Control": "no-store" } });
}
