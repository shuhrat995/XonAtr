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
import { store, upsertProducts } from "@/lib/store";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

const DEFAULT_IMAGE = "/images/products/img/Dropped_Image.png";
const DEFAULT_NOTES_IMAGE = "/images/products/img/Dropped_Image_(2).png";
const MAX_ITEMS = 1000;

type Row = Record<string, unknown>;

function parseCsv(text: string): Row[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }
    if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (ch !== "\r") {
      cell += ch;
    }
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }

  const nonEmpty = rows.filter((item) => item.some((value) => value.trim() !== ""));
  if (!nonEmpty.length) return [];
  const headers = nonEmpty[0].map((h) =>
    h
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_]/g, ""),
  );
  return nonEmpty.slice(1).map((values) => {
    const record: Row = {};
    headers.forEach((header, index) => {
      if (header) record[header] = (values[index] ?? "").trim();
    });
    return record;
  });
}

function field(row: Row, ...keys: string[]): string {
  for (const key of keys) {
    const value = row[key];
    if (value !== undefined && value !== null && String(value).trim() !== "") return String(value).trim();
  }
  return "";
}

function resolveFamily(raw: string): { key: string; name: string } {
  const value = raw.trim().toLowerCase();
  if (["oud", "floral", "woody", "gourmand", "fresh"].includes(value)) {
    return { key: value, name: FAMILY_NAMES[value] };
  }
  const byName = Object.entries(FAMILY_NAMES).find(([, name]) => name.toLowerCase() === value);
  if (byName) return { key: byName[0], name: byName[1] };
  const aliases: [string, string][] = [
    ["sharqona", "oud"],
    ["oud", "oud"],
    ["gulli", "floral"],
    ["floral", "floral"],
    ["qahrabo", "woody"],
    ["yog", "woody"],
    ["woody", "woody"],
    ["gourman", "gourmand"],
    ["gourmand", "gourmand"],
    ["fresh", "fresh"],
  ];
  const match = aliases.find(([alias]) => value.includes(alias));
  const key = normalizeFamilyKey(match?.[1] ?? "oud", "oud") ?? "oud";
  return { key, name: FAMILY_NAMES[key] };
}

function resolveGender(raw: string): string {
  const value = raw.trim().toLowerCase();
  if (["ayollar", "women", "woman", "female", "for her"].includes(value)) return "Ayollar";
  if (["erkaklar", "men", "man", "male", "for him"].includes(value)) return "Erkaklar";
  return normalizeGender(raw, "Unisex") ?? "Unisex";
}

function readRows(body: unknown): Row[] | null {
  if (Array.isArray(body)) return body.filter((item): item is Row => Boolean(item) && typeof item === "object");
  if (!body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  if (Array.isArray(record.items)) {
    return record.items.filter((item): item is Row => Boolean(item) && typeof item === "object");
  }
  if (Array.isArray(record.products)) {
    return record.products.filter((item): item is Row => Boolean(item) && typeof item === "object");
  }
  if (typeof record.csv === "string") return parseCsv(record.csv);
  if (typeof record.json === "string") {
    try {
      return readRows(JSON.parse(record.json));
    } catch {
      return null;
    }
  }
  return null;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return forbidden();
  if (isReadOnlyDemo()) return demoReadOnly();
  if (!(await currentAdmin())) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });

  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
  let rows: Row[] | null = null;
  if (contentType.includes("text/csv") || contentType.includes("text/plain")) {
    rows = parseCsv(await request.text().catch(() => ""));
  } else {
    const body = await request.json().catch(() => null);
    rows = readRows(body);
  }
  if (!rows || !rows.length) {
    return NextResponse.json({ error: "Import uchun ma'lumot topilmadi. CSV yoki JSON yuboring." }, { status: 400 });
  }
  if (rows.length > MAX_ITEMS) {
    return NextResponse.json({ error: `Bir martada ko'pi bilan ${MAX_ITEMS} mahsulot import qilish mumkin` }, { status: 400 });
  }

  const all = [...(await store.products())];
  const bySku = new Map(all.map((product) => [product.sku.toLowerCase(), product]));
  const valid: Product[] = [];
  const errors: string[] = [];
  let created = 0;
  let updated = 0;

  rows.forEach((row, index) => {
    const line = index + 2;
    const name = cleanText(field(row, "name", "nom", "nomi", "title"), 120);
    if (name.length < 2) {
      errors.push(`${line}-qator: name bo'sh yoki juda qisqa`);
      return;
    }

    const rawSize = field(row, "size", "hajm", "volume", "ml");
    const sizeMatch = rawSize.match(/^(\d+)\s*(?:ml)?$/i);
    const size = rawSize ? (sizeMatch ? Number(sizeMatch[1]) : NaN) : 100;
    if (size !== 50 && size !== 100) {
      errors.push(`${line}-qator (${name}): size 50ml yoki 100ml bo'lishi kerak`);
      return;
    }

    const rawPrice = field(row, "price", "narx");
    const rawPrice100 = field(row, "price100", "price_100", "100ml_price", "price_100ml");
    const price = parseMoney(rawPrice || (size === 100 ? rawPrice100 : ""), { min: 1 });
    if (price === null) {
      errors.push(`${line}-qator (${name}): price noto'g'ri`);
      return;
    }

    let price50: number;
    let price100: number;
    if (size === 50) {
      price50 = price;
      const parsedPrice100 = parseMoney(rawPrice100, { min: 1 });
      if (parsedPrice100 === null) {
        errors.push(`${line}-qator (${name}): size 50ml bo'lsa price100 ham kiritilishi kerak`);
        return;
      }
      price100 = parsedPrice100;
    } else {
      price100 = price;
      const rawPrice50 = field(row, "price50", "price_50", "50ml_price", "price_50ml");
      if (rawPrice50) {
        const parsed = parseMoney(rawPrice50, { min: 1 });
        if (parsed === null) {
          errors.push(`${line}-qator (${name}): price50 noto'g'ri`);
          return;
        }
        price50 = parsed;
      } else {
        price50 = computePrice50(price100);
      }
    }
    if (price50 >= price100) {
      errors.push(`${line}-qator (${name}): 50ml narxi 100ml narxidan kichik bo'lishi kerak`);
      return;
    }

    const rawStock = field(row, "stock", "qoldiq", "quantity", "miqdor");
    const stock = rawStock ? parseWholeNumber(rawStock, { min: 0, max: 1_000_000 }) : 10;
    if (stock === null) {
      errors.push(`${line}-qator (${name}): stock noto'g'ri`);
      return;
    }

    const rawCost = field(row, "cost", "tannarx");
    let cost = price === null ? 0 : Math.round(price * 0.6);
    if (rawCost) {
      const parsed = parseMoney(rawCost, { min: 0 });
      if (parsed === null) {
        errors.push(`${line}-qator (${name}): cost noto'g'ri`);
        return;
      }
      cost = parsed;
    }

    const rawWholesale = field(row, "wholesale_price", "wholesaleprice", "optom_narx", "wholesale");
    let wholesalePrice: number | undefined;
    if (rawWholesale) {
      const parsed = parseMoney(rawWholesale, { min: 1 });
      if (parsed === null) {
        errors.push(`${line}-qator (${name}): wholesale_price noto'g'ri`);
        return;
      }
      wholesalePrice = parsed;
    }

    const image = normalizeImage(field(row, "image", "image_url", "imageurl", "rasm", "img"), DEFAULT_IMAGE);
    if (image === null) {
      errors.push(`${line}-qator (${name}): image URL noto'g'ri (http(s) yoki /images/...)`);
      return;
    }

    const notesImage = normalizeImage(
      field(row, "notes_image", "notesimage", "notes_image_url"),
      DEFAULT_NOTES_IMAGE,
    );
    if (notesImage === null) {
      errors.push(`${line}-qator (${name}): notes_image URL noto'g'ri`);
      return;
    }

    const rawLongevity = field(row, "longevity_hours", "longevityhours", "longevity", "chidamlilik");
    const longevityHours = rawLongevity
      ? parseWholeNumber(rawLongevity, { min: 1, max: 240 })
      : 8;
    if (longevityHours === null) {
      errors.push(`${line}-qator (${name}): longevity_hours 1–240 oralig'ida bo'lishi kerak`);
      return;
    }

    const family = resolveFamily(
      field(row, "category", "family", "family_key", "familykey", "toifa"),
    );
    const gender = resolveGender(field(row, "gender", "jins"));

    const rawSku = cleanText(field(row, "sku", "kod"), 40);
    const existing = rawSku ? bySku.get(rawSku.toLowerCase()) : undefined;
    const id = existing?.id ?? nextProductId(all);
    let sku = rawSku || `ATR-${family.key.slice(0, 3).toUpperCase()}-${id.slice(1)}`;
    if (!rawSku) {
      let suffix = 2;
      while (bySku.has(sku.toLowerCase())) {
        sku = `ATR-${family.key.slice(0, 3).toUpperCase()}-${id.slice(1)}-${suffix}`;
        suffix += 1;
      }
    }

    const rawStatus = field(row, "stock_status", "stockstatus", "ombor_holati").toLowerCase();
    const stockStatus: "in_stock" | "out_of_stock" =
      stock === 0 || ["out_of_stock", "out", "tugagan", "yoq"].includes(rawStatus) ? "out_of_stock" : "in_stock";

    const description =
      cleanText(field(row, "description", "tavsif", "izoh"), 2000) ||
      `${name} — ${family.name} kompozitsiyasi.`;

    const product: Product = {
      id,
      sku,
      slug: existing?.slug ?? uniqueSlug(name, all),
      name,
      brand: cleanText(field(row, "brand", "brend"), 80) || undefined,
      family: family.name,
      familyKey: family.key,
      gender,
      volumes: [
        { ml: 50, price: price50 },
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
        top: parseNotes(field(row, "notes_top", "notestop", "top_notes"), ["Bergamot", "Zafaron"]),
        mid: parseNotes(field(row, "notes_mid", "notesmid", "heart_notes"), ["Atirgul", "Kardamon"]),
        base: parseNotes(field(row, "notes_base", "notesbase", "base_notes"), ["Oud", "Ambra"]),
      },
      description,
      rating: existing?.rating ?? 0,
      reviews: existing?.reviews ?? 0,
      badge: stock < 10 ? "Kritik qoldiq" : existing?.badge ?? "Yangi",
      status: "faol",
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };

    if (existing) {
      const indexInAll = all.findIndex((item) => item.id === existing.id);
      if (indexInAll >= 0) all[indexInAll] = product;
      updated += 1;
    } else {
      all.push(product);
      created += 1;
    }
    bySku.set(sku.toLowerCase(), product);
    valid.push(product);
  });

  if (!valid.length) {
    return NextResponse.json(
      { error: "Hech bir qator import qilinmadi", errors: errors.slice(0, 20) },
      { status: 400 },
    );
  }

  await upsertProducts(valid);
  await publishRealtime("atelier_products");

  return NextResponse.json(
    {
      ok: true,
      imported: valid.length,
      created,
      updated,
      errors: errors.slice(0, 50),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
