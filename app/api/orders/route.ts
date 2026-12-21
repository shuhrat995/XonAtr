import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/account";
import { notifyNewOrder } from "@/lib/notifications";
import { currentAdmin } from "@/lib/auth-server";
import { upsertProfile } from "@/lib/profiles";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { publishRealtime } from "@/lib/realtime";
import { forbidden, isSameOrigin, tooMany } from "@/lib/security";
import { defaultRegion, regionOfCity } from "@/lib/regions";
import { createOrderTx, store } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const STATUSES: OrderStatus[] = ["yangi", "tasdiqlangan", "yetkazilmoqda", "yakunlangan", "bekor"];

function positiveInt(value: string | null, fallback: number, max: number) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(1, Math.floor(parsed)));
}

export async function GET(request: Request) {
  if (!(await currentAdmin())) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  const url = new URL(request.url);
  const status = url.searchParams.get("status") ?? "all";
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const page = positiveInt(url.searchParams.get("page"), 1, 100_000);
  const limit = positiveInt(url.searchParams.get("limit"), 20, 100);
  const since = url.searchParams.get("since");

  const all = await store.orders();
  const counts = STATUSES.reduce<Record<string, number>>(
    (acc, s) => ({ ...acc, [s]: all.filter((o) => o.status === s).length }),
    { all: all.length },
  );

  let items = all.filter((o) => {
    if (status !== "all" && o.status !== status) return false;
    if (since && new Date(o.createdAt).getTime() <= new Date(since).getTime()) return false;
    if (q) {
      const hay = `${o.code} ${o.customer.name} ${o.customer.phone} ${o.city} ${o.source ?? ""} ${o.items.map((i) => i.name).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  items = [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / limit));
  return NextResponse.json(
    { items: items.slice((page - 1) * limit, page * limit), total, page, limit, pages, counts, serverTime: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return forbidden();
  const limit = await rateLimit(`order:${clientIp(request)}`, 12, 600);
  if (!limit.ok) return tooMany(limit.retryAfter);

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Ma'lumot yuborilmadi" }, { status: 400 });
  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (!rawItems.length) return NextResponse.json({ error: "Savat bo'sh" }, { status: 400 });
  if (rawItems.length > 20) return NextResponse.json({ error: "Bir buyurtmada 20 tadan ko'p pozitsiya bo'lmasligi kerak" }, { status: 400 });

  const name = String(body.customer?.name ?? "").trim().slice(0, 80);
  const phone = String(body.customer?.phone ?? "").trim();
  const phoneDigits = phone.replace(/\D/g, "");
  if (name.length < 3) return NextResponse.json({ error: "Ism-familiya kiritilishi shart" }, { status: 400 });
  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    return NextResponse.json({ error: "Telefon raqami noto'g'ri" }, { status: 400 });
  }

  const products = await store.products();
  const requested = new Map<string, number>();
  const lines: { productId: string; ml: number; qty: number }[] = [];

  for (const raw of rawItems) {
    if (!raw || typeof raw !== "object") {
      return NextResponse.json({ error: "Buyurtma tarkibi noto'g'ri" }, { status: 400 });
    }
    const item = raw as { productId?: unknown; ml?: unknown; qty?: unknown };
    const product = products.find((p) => p.id === item.productId || p.slug === item.productId);
    if (!product || product.status !== "faol") {
      return NextResponse.json({ error: `Mahsulot topilmadi: ${String(item.productId ?? "")}` }, { status: 400 });
    }
    const ml = Number(item.ml ?? product.volumes[0].ml);
    const volume = product.volumes.find((v) => v.ml === ml);
    if (!volume) return NextResponse.json({ error: `Hajm topilmadi: ${ml}ml` }, { status: 400 });
    const qty = Number(item.qty ?? 1);
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      return NextResponse.json({ error: "Mahsulot miqdori 1 dan 99 gacha butun son bo'lishi kerak" }, { status: 400 });
    }
    requested.set(product.id, (requested.get(product.id) ?? 0) + qty);
    lines.push({ productId: product.id, ml, qty });
  }

  const address = String(body.address ?? "").trim().slice(0, 300);
  if (address.length < 5) {
    return NextResponse.json({ error: "Yetkazib berish manzili kiritilishi shart" }, { status: 400 });
  }

  const source = String(body.source ?? "Sayt").trim().slice(0, 120) || "Sayt";
  const settings = await store.settings();
  const regionInput = String(body.region ?? "").trim().slice(0, 80);
  const districtInput = String(body.district ?? "").trim().slice(0, 80);
  const legacyCity = String(body.city ?? "").trim().slice(0, 120);
  const region = settings.regions.includes(regionInput) ? regionInput : "";
  const district = districtInput;
  const city =
    region || district
      ? [region || defaultRegion(settings.regions), district].filter(Boolean).join(", ")
      : legacyCity || defaultRegion(settings.regions);
  const account = await getSessionUser();

  const result = await createOrderTx({
    lines,
    customer: { name, phone },
    city,
    address,
    payment: String(body.payment ?? "Yetkazib berishda naqd yoki karta").trim().slice(0, 60),
    note: String(body.note ?? "").trim().slice(0, 500),
    source,
    userId: account?.id,
  });
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const profileDistrict = district || legacyCity || districtInput;
  const profileRegion = region || regionOfCity(profileDistrict) || defaultRegion(settings.regions);
  await upsertProfile({
    name,
    phone,
    region: profileRegion,
    district: profileDistrict,
    street: address,
    note: result.order.note,
    source,
  });
  await publishRealtime("atelier_orders");
  await publishRealtime("atelier_profiles");
  void notifyNewOrder(result.order);

  return NextResponse.json(result.order, { status: 201, headers: { "Cache-Control": "no-store" } });
}
