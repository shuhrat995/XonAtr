import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/auth-server";
import {
  FAMILY_NAMES,
  cleanText,
  computePrice50,
  nextProductId,
  normalizeFamilyKey,
  normalizeGender,
  normalizeImage,
  parseMoney,
  parseNotes,
  parseWholeNumber,
  uniqueSlug,
} from "@/lib/catalog-input";
import { publishRealtime } from "@/lib/realtime";
import { demoReadOnly, forbidden, isReadOnlyDemo, isSameOrigin } from "@/lib/security";
import { publicProduct, store, upsertProduct } from "@/lib/store";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

function positiveInt(value: string | null, fallback: number, max: number) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(1, Math.floor(parsed)));
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const family = url.searchParams.get("family") ?? "";
  const genderParam = (url.searchParams.get("gender") ?? "").trim().toLowerCase();
  const genderValue = genderParam === "universal" ? "Unisex" : genderParam === "ayollar" ? "Ayollar" : genderParam === "erkaklar" ? "Erkaklar" : "";
  const volume = url.searchParams.get("volume") ?? "";
  const sort = url.searchParams.get("sort") ?? "default";
  const stock = url.searchParams.get("stock") ?? "";
  const status = url.searchParams.get("status") ?? "";
  const page = positiveInt(url.searchParams.get("page"), 1, 100_000);
  const limit = positiveInt(url.searchParams.get("limit"), 12, 120);
  const isAdmin = Boolean(await currentAdmin());

  const all = (await store.products()).filter((product) => isAdmin || product.status !== "arxiv");

  const facets = {
    families: Object.entries(
      all.reduce<Record<string, { key: string; name: string; count: number }>>((acc, p) => {
        acc[p.familyKey] ??= { key: p.familyKey, name: p.family, count: 0 };
        acc[p.familyKey].count += 1;
        return acc;
      }, {}),
    )
      .map(([, v]) => v)
      .sort((a, b) => b.count - a.count),
    totalStock: all.reduce((s, p) => s + p.stock, 0),
    critical: all.filter((p) => p.stock < 10).length,
    genders: [
      { key: "ayollar", label: "Ayollar", count: all.filter((p) => p.gender === "Ayollar").length },
      { key: "erkaklar", label: "Erkaklar", count: all.filter((p) => p.gender === "Erkaklar").length },
      { key: "universal", label: "Universal", count: all.filter((p) => p.gender === "Unisex").length },
    ],
  };

  let items = all.filter((p) => {
    if (family && family !== "all" && p.familyKey !== family) return false;
    if (genderValue && p.gender !== genderValue) return false;
    if (volume && volume !== "all" && !p.volumes.some((v) => String(v.ml) === volume)) return false;
    if (stock === "critical" && p.stock >= 10) return false;
    if (stock === "in" && p.stock === 0) return false;
    if (stock === "out" && p.stock !== 0) return false;
    if (status && status !== "all" && p.status !== status) return false;
    if (q) {
      const hay = `${p.name} ${p.brand ?? ""} ${p.sku} ${p.family} ${p.gender} ${p.notes.top.join(" ")} ${p.notes.mid.join(" ")} ${p.notes.base.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (sort === "price-asc") items = [...items].sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") items = [...items].sort((a, b) => b.price - a.price);
  else if (sort === "stock-asc") items = [...items].sort((a, b) => a.stock - b.stock);
  else if (sort === "name") items = [...items].sort((a, b) => a.name.localeCompare(b.name));
  else items = [...items].sort((a, b) => a.id.localeCompare(b.id));

  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / limit));
  // Tannarx (cost) faqat admin ko'radi.
  const slice = items.slice((page - 1) * limit, page * limit).map((product) => (isAdmin ? product : publicProduct(product)));

  return NextResponse.json({ items: slice, total, page, limit, pages, facets }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return forbidden();
  if (isReadOnlyDemo()) return demoReadOnly();
  if (!(await currentAdmin())) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Ma'lumot yuborilmadi" }, { status: 400 });

  const all = await store.products();
  const DEFAULT_IMAGE = "/images/products/img/Dropped_Image.png";

  const name = cleanText(body.name, 120);
  if (!name) return NextResponse.json({ error: "Nom kiritilishi shart" }, { status: 400 });

  const price100 = parseMoney(body.price, { min: 1 });
  if (price100 === null) {
    return NextResponse.json({ error: "Narx noto'g'ri" }, { status: 400 });
  }

  const requestedPrice50 = body.price50 === undefined || body.price50 === "" ? null : parseMoney(body.price50, { min: 1 });
  if (requestedPrice50 === null && body.price50 !== undefined && body.price50 !== "") {
    return NextResponse.json({ error: "50 ml narxi noto'g'ri" }, { status: 400 });
  }
  if (requestedPrice50 !== null && requestedPrice50 >= price100) {
    return NextResponse.json({ error: "50 ml narxi 100 ml narxidan kichik bo'lishi kerak" }, { status: 400 });
  }

  const stock = body.stock === undefined ? 0 : parseWholeNumber(body.stock);
  if (stock === null) return NextResponse.json({ error: "Qoldiq manfiy bo'lmagan butun son bo'lishi kerak" }, { status: 400 });

  const stockStatusInput = body.stockStatus === undefined ? "in_stock" : String(body.stockStatus);
  if (!["in_stock", "out_of_stock"].includes(stockStatusInput)) {
    return NextResponse.json({ error: "Ombor holati noto'g'ri" }, { status: 400 });
  }
  const stockStatus = stock === 0 ? "out_of_stock" : (stockStatusInput as "in_stock" | "out_of_stock");

  const brand = cleanText(body.brand, 80) || undefined;

  const wholesaleRaw = body.wholesalePrice ?? body.wholesale_price;
  let wholesalePrice: number | undefined;
  if (wholesaleRaw !== undefined && wholesaleRaw !== null && wholesaleRaw !== "") {
    const parsed = parseMoney(wholesaleRaw, { min: 1 });
    if (parsed === null) return NextResponse.json({ error: "Optom narxi noto'g'ri" }, { status: 400 });
    wholesalePrice = parsed;
  }

  const cost = body.cost === undefined ? Math.round(price100 * 0.6) : parseMoney(body.cost);
  if (cost === null) return NextResponse.json({ error: "Tannarx noto'g'ri" }, { status: 400 });

  const gender = normalizeGender(body.gender, "Unisex");
  if (!gender) return NextResponse.json({ error: "Jins noto'g'ri" }, { status: 400 });

  const familyKey = normalizeFamilyKey(body.familyKey, "oud");
  if (!familyKey) return NextResponse.json({ error: "Toifa noto'g'ri" }, { status: 400 });

  const image = normalizeImage(body.image, DEFAULT_IMAGE);
  if (image === null) return NextResponse.json({ error: "Rasm manzili noto'g'ri" }, { status: 400 });

  const notesImage = normalizeImage(body.notesImage, "");
  if (notesImage === null) return NextResponse.json({ error: "Notalar rasmi manzili noto'g'ri" }, { status: 400 });
  if (!notesImage) return NextResponse.json({ error: "Notalar rasmini yuklang" }, { status: 400 });

  const longevityHours = parseWholeNumber(body.longevityHours, { min: 1, max: 240 });
  if (longevityHours === null) {
    return NextResponse.json({ error: "Atir necha soatgacha turishini kiriting (1–240)" }, { status: 400 });
  }

  const id = nextProductId(all);
  const requestedSku = cleanText(body.sku, 40);
  if (requestedSku && all.some((product) => product.sku.toLowerCase() === requestedSku.toLowerCase())) {
    return NextResponse.json({ error: "Bu SKU boshqa mahsulotda band" }, { status: 409 });
  }
  const sku = requestedSku || `ATR-${familyKey.slice(0, 3).toUpperCase()}-${id.slice(1)}`;

  const product: Product = {
    id,
    sku,
    slug: uniqueSlug(name, all),
    name,
    brand,
    family: FAMILY_NAMES[familyKey],
    familyKey,
    gender,
    volumes: [
      { ml: 50, price: requestedPrice50 ?? computePrice50(price100) },
      { ml: 100, price: price100 },
    ],
    price: price100,
    cost,
    wholesalePrice,
    stock,
    stockStatus,
    image,
    notesImage: notesImage || undefined,
    longevityHours,
    notes: {
      top: parseNotes(body.notesTop, ["Bergamot", "Zafaron"]),
      mid: parseNotes(body.notesMid, ["Damashq Atirguli", "Kardamon"]),
      base: parseNotes(body.notesBase, ["Kambodja Oudi", "Ambra"]),
    },
    description: cleanText(body.description, 2000) || "Mualliflik kompozitsiyasi.",
    rating: 0,
    reviews: 0,
    badge: stock < 10 ? "Kritik qoldiq" : "Yangi",
    status: "faol",
    createdAt: new Date().toISOString(),
  };

  await upsertProduct(product);
  await publishRealtime("atelier_products");
  return NextResponse.json(product, { status: 201 });
}
