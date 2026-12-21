import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/auth-server";
import {
  FAMILY_NAMES,
  cleanText,
  computePrice50,
  normalizeFamilyKey,
  normalizeGender,
  normalizeImage,
  parseMoney,
  parseNotes,
  parseWholeNumber,
} from "@/lib/catalog-input";
import { publishRealtime } from "@/lib/realtime";
import { demoReadOnly, forbidden, isReadOnlyDemo, isSameOrigin } from "@/lib/security";
import { publicProduct, removeProductRow, store, upsertProduct } from "@/lib/store";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const all = await store.products();
  const product = all.find((p) => p.id === id || p.slug === id);
  const isAdmin = Boolean(await currentAdmin());
  if (!product || (product.status !== "faol" && !isAdmin)) {
    return NextResponse.json({ error: "Mahsulot topilmadi" }, { status: 404 });
  }
  // Tannarx faqat admin javobida qoladi.
  return NextResponse.json(isAdmin ? product : publicProduct(product), { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: Request, ctx: Ctx) {
  if (!isSameOrigin(request)) return forbidden();
  if (isReadOnlyDemo()) return demoReadOnly();
  if (!(await currentAdmin())) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Ma'lumot yuborilmadi" }, { status: 400 });

  const all = await store.products();
  const index = all.findIndex((p) => p.id === id || p.slug === id);
  if (index === -1) return NextResponse.json({ error: "Mahsulot topilmadi" }, { status: 404 });
  const current = all[index];

  const name = body.name !== undefined ? cleanText(body.name, 120) : current.name;
  if (!name) return NextResponse.json({ error: "Nom kiritilishi shart" }, { status: 400 });

  const price = body.price !== undefined ? parseMoney(body.price, { min: 1 }) : current.price;
  if (price === null) {
    return NextResponse.json({ error: "Narx noto'g'ri" }, { status: 400 });
  }

  const hasPrice50 = body.price50 !== undefined && body.price50 !== "";
  const requestedPrice50 = hasPrice50 ? parseMoney(body.price50, { min: 1 }) : null;
  if (hasPrice50 && requestedPrice50 === null) {
    return NextResponse.json({ error: "50 ml narxi noto'g'ri" }, { status: 400 });
  }
  if (requestedPrice50 !== null && requestedPrice50 >= price) {
    return NextResponse.json({ error: "50 ml narxi 100 ml narxidan kichik bo'lishi kerak" }, { status: 400 });
  }

  const stock = body.stock !== undefined ? parseWholeNumber(body.stock) : current.stock;
  if (stock === null) return NextResponse.json({ error: "Qoldiq manfiy bo'lmagan butun son bo'lishi kerak" }, { status: 400 });

  let stockStatus = current.stockStatus ?? (current.stock > 0 ? "in_stock" : "out_of_stock");
  if (body.stockStatus !== undefined) {
    const parsed = String(body.stockStatus);
    if (parsed !== "in_stock" && parsed !== "out_of_stock") {
      return NextResponse.json({ error: "Ombor holati noto'g'ri" }, { status: 400 });
    }
    stockStatus = parsed;
  } else if (body.stock !== undefined) {
    stockStatus = stock === 0 ? "out_of_stock" : "in_stock";
  }
  if (stock === 0) stockStatus = "out_of_stock";

  const brand = body.brand !== undefined ? cleanText(body.brand, 80) || undefined : current.brand;

  let wholesalePrice = current.wholesalePrice;
  if (body.wholesalePrice !== undefined || body.wholesale_price !== undefined) {
    const raw = body.wholesalePrice ?? body.wholesale_price;
    if (raw === null || raw === "") {
      wholesalePrice = undefined;
    } else {
      const parsed = parseMoney(raw, { min: 1 });
      if (parsed === null) return NextResponse.json({ error: "Optom narxi noto'g'ri" }, { status: 400 });
      wholesalePrice = parsed;
    }
  }

  const cost = body.cost !== undefined ? parseMoney(body.cost) : current.cost;
  if (cost === null) return NextResponse.json({ error: "Tannarx noto'g'ri" }, { status: 400 });

  const gender = normalizeGender(body.gender, current.gender);
  if (!gender) return NextResponse.json({ error: "Jins noto'g'ri" }, { status: 400 });

  const familyKey = normalizeFamilyKey(body.familyKey, current.familyKey);
  if (!familyKey) return NextResponse.json({ error: "Toifa noto'g'ri" }, { status: 400 });

  const sku = body.sku !== undefined ? cleanText(body.sku, 40) : current.sku;
  if (!sku) return NextResponse.json({ error: "SKU kiritilishi shart" }, { status: 400 });
  if (all.some((product) => product.id !== current.id && product.sku.toLowerCase() === sku.toLowerCase())) {
    return NextResponse.json({ error: "Bu SKU boshqa mahsulotda band" }, { status: 409 });
  }

  const image = normalizeImage(body.image, current.image);
  if (image === null) return NextResponse.json({ error: "Rasm manzili noto'g'ri" }, { status: 400 });

  const notesImage = body.notesImage !== undefined ? normalizeImage(body.notesImage, "") : normalizeImage(current.notesImage, "");
  if (notesImage === null) return NextResponse.json({ error: "Notalar rasmi manzili noto'g'ri" }, { status: 400 });
  if (body.notesImage !== undefined && !notesImage) {
    return NextResponse.json({ error: "Notalar rasmini yuklang" }, { status: 400 });
  }

  const longevityHours =
    body.longevityHours !== undefined ? parseWholeNumber(body.longevityHours, { min: 1, max: 240 }) : current.longevityHours;
  if (longevityHours === null) {
    return NextResponse.json({ error: "Atir necha soatgacha turishini kiriting (1–240)" }, { status: 400 });
  }

  const status = body.status !== undefined ? String(body.status) : current.status;
  if (!["faol", "arxiv"].includes(status)) {
    return NextResponse.json({ error: "Mahsulot holati noto'g'ri" }, { status: 400 });
  }

  const currentPrice50 = current.volumes.find((volume) => volume.ml === 50)?.price;
  const price50 =
    requestedPrice50 ??
    (price === current.price && currentPrice50 ? currentPrice50 : computePrice50(price));
  if (price50 >= price) {
    return NextResponse.json({ error: "50 ml narxi 100 ml narxidan kichik bo'lishi kerak" }, { status: 400 });
  }

  const next: Product = {
    ...current,
    name,
    brand,
    sku,
    family: FAMILY_NAMES[familyKey],
    familyKey,
    gender,
    price,
    volumes: [
      { ml: 50, price: price50 },
      { ml: 100, price },
    ],
    cost,
    wholesalePrice,
    stock,
    stockStatus,
    status,
    description: body.description !== undefined ? cleanText(body.description, 2000) : current.description,
    image,
    notesImage: notesImage || undefined,
    longevityHours,
    notes: {
      top: parseNotes(body.notesTop, current.notes.top),
      mid: parseNotes(body.notesMid, current.notes.mid),
      base: parseNotes(body.notesBase, current.notes.base),
    },
  };
  // Slug o'zgarmaydi: eski havolalar va SEO indeks buzilmasligi uchun.
  next.slug = current.slug;
  next.badge = next.stock < 10 ? "Kritik qoldiq" : next.badge === "Kritik qoldiq" ? null : next.badge;

  await upsertProduct(next);
  await publishRealtime("atelier_products");
  return NextResponse.json(next);
}

export async function DELETE(request: Request, ctx: Ctx) {
  if (!isSameOrigin(request)) return forbidden();
  if (isReadOnlyDemo()) return demoReadOnly();
  if (!(await currentAdmin())) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  const { id } = await ctx.params;
  const all = await store.products();
  const product = all.find((p) => p.id === id || p.slug === id);
  if (!product) return NextResponse.json({ error: "Mahsulot topilmadi" }, { status: 404 });

  const usedInOrders = (await store.orders()).some((order) => order.items.some((item) => item.productId === product.id));
  if (usedInOrders) {
    return NextResponse.json(
      { error: "Bu mahsulot buyurtmalarda mavjud. Avval buyurtmalar tarixini tekshiring." },
      { status: 409 },
    );
  }

  await removeProductRow(product.id);
  await publishRealtime("atelier_products");
  return NextResponse.json({ ok: true, deleted: product.id });
}
