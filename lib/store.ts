import { db } from "@/lib/db";
import { normalizeOrderStatus } from "@/lib/orders";
import { DEFAULT_SETTINGS, normalizeSettings } from "@/lib/settings-schema";
import type { CustomerProfileRecord, Order, OrderItem, OrderStatus, Product, SiteSettings } from "./types";

type Sql = Awaited<ReturnType<typeof db>>;

async function readDocs<T>(table: "products" | "orders" | "profiles", order: string): Promise<T[]> {
  const sql = await db();
  const rows = await sql.unsafe(`select doc from ${table} order by ${order}`);
  return rows.map((row) => row.doc as T);
}

function mapOrder(raw: Order): Order {
  return {
    ...raw,
    status: normalizeOrderStatus(raw.status),
  };
}

export const store = {
  products: () => readDocs<Product>("products", "id"),
  orders: async (): Promise<Order[]> => (await readDocs<Order>("orders", "created_at desc")).map(mapOrder),
  profiles: () => readDocs<CustomerProfileRecord>("profiles", "updated_at desc"),
  settings: async (): Promise<SiteSettings> => {
    try {
      const sql = await db();
      const [row] = await sql`select doc from settings where id = 'site' limit 1`;
      return normalizeSettings((row?.doc as Partial<SiteSettings> | undefined) ?? DEFAULT_SETTINGS);
    } catch {
      return DEFAULT_SETTINGS;
    }
  },
  saveSettings: async (next: SiteSettings) => {
    const clean = normalizeSettings(next);
    const sql = await db();
    await sql`insert into settings (id, doc) values ('site', ${sql.json(clean)})
      on conflict (id) do update set doc = excluded.doc`;
    return clean;
  },
};

/** Ochiq (mijoz) javoblari uchun tannarx olib tashlanadi. Optom narx sozlamaga qarab qaytariladi. */
export function publicProduct(product: Product, opts?: { showWholesalePrice?: boolean }): Omit<Product, "cost"> {
  const copy: Partial<Product> = { ...product };
  delete copy.cost;
  if (!opts?.showWholesalePrice) {
    delete copy.wholesalePrice;
  }
  return copy as Omit<Product, "cost">;
}

/** Bitta mahsulotni yozadi — butun jadvalni qayta yozmaydi. */
export async function upsertProduct(product: Product) {
  const sql = await db();
  await sql`insert into products (id, doc, updated_at) values (${product.id}, ${sql.json(product)}, now())
    on conflict (id) do update set doc = excluded.doc, updated_at = now()`;
}

/** Bir nechta mahsulotni bitta tranzaksiyada yozadi (ommaviy CSV/JSON import uchun). */
export async function upsertProductsBatch(products: Product[]) {
  if (!products.length) return;
  const sql = await db();
  await sql.begin(async (tx) => {
    for (const product of products) {
      await tx`insert into products (id, doc, updated_at) values (${product.id}, ${tx.json(product)}, now())
        on conflict (id) do update set doc = excluded.doc, updated_at = now()`;
    }
  });
}

export async function removeProductRow(id: string) {
  const sql = await db();
  await sql`delete from products where id = ${id}`;
}

/** Bitta mijoz profilini yozadi — boshqa profillarga tegmaydi. */
export async function saveProfileRecord(profile: CustomerProfileRecord) {
  const sql = await db();
  await sql`insert into profiles (id, doc, updated_at) values (${profile.id}, ${sql.json(profile)}, ${profile.updatedAt})
    on conflict (id) do update set doc = excluded.doc, updated_at = excluded.updated_at`;
}

export type TxFailure = { error: string; status: number };

export type NewOrderInput = {
  lines: { productId: string; ml: number; qty: number }[];
  customer: { name: string; phone: string };
  city: string;
  address: string;
  payment: string;
  note: string;
  source: string;
  userId?: string;
};

function quantitiesOf(order: Order) {
  const map = new Map<string, number>();
  for (const item of order.items) map.set(item.productId, (map.get(item.productId) ?? 0) + item.qty);
  return map;
}

function withStock(product: Product, stock: number): Product {
  return {
    ...product,
    stock,
    badge: stock === 0 ? "Tugagan" : stock < 10 ? "Kritik qoldiq" : product.badge === "Kritik qoldiq" || product.badge === "Tugagan" ? null : product.badge,
  };
}

/**
 * Buyurtma yaratish bitta tranzaksiyada: qoldiq tekshiriladi va kamaytiriladi,
 * buyurtma kodi takrorlanmasligi uchun advisory lock olinadi. Yarim yozuv qolmaydi.
 */
export async function createOrderTx(input: NewOrderInput): Promise<{ order: Order } | TxFailure> {
  const sql: Sql = await db();
  return sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtext('shop:order-code'))`;

    const ids = [...new Set(input.lines.map((line) => line.productId))];
    const rows = await tx`select id, doc from products where id = any(${ids}) for update`;
    const products = new Map<string, Product>(rows.map((row) => [String(row.id), row.doc as Product]));

    const items: OrderItem[] = [];
    const totals = new Map<string, number>();

    for (const line of input.lines) {
      const product = products.get(line.productId);
      if (!product || product.status !== "faol") {
        return { error: `Mahsulot topilmadi: ${line.productId}`, status: 400 };
      }
      const volume = product.volumes.find((entry) => entry.ml === line.ml);
      if (!volume) return { error: `Hajm topilmadi: ${line.ml}ml`, status: 400 };

      const totalQty = (totals.get(product.id) ?? 0) + line.qty;
      if (product.stock < totalQty) {
        return { error: `${product.name} uchun qoldiq yetarli emas`, status: 409 };
      }
      totals.set(product.id, totalQty);
      items.push({
        productId: product.id,
        name: product.name,
        ml: line.ml,
        price: volume.price,
        qty: line.qty,
        image: product.image,
      });
    }

    const codeRows = await tx`select doc->>'code' as code from orders`;
    let maxCode = 1000;
    for (const row of codeRows) {
      const parsed = Number(String(row.code ?? "").split("-").pop());
      if (Number.isFinite(parsed)) maxCode = Math.max(maxCode, parsed);
    }

    const order: Order = {
      id: `o${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
      code: `ORD-${new Date().getFullYear()}-${maxCode + 1}`,
      customer: input.customer,
      city: input.city,
      address: input.address,
      items,
      total: items.reduce((sum, item) => sum + item.price * item.qty, 0),
      payment: input.payment,
      status: "yangi",
      note: input.note,
      source: input.source,
      userId: input.userId,
      createdAt: new Date().toISOString(),
    };

    await tx`insert into orders (id, doc, created_at) values (${order.id}, ${tx.json(order)}, ${order.createdAt})`;

    for (const [productId, qty] of totals) {
      const product = products.get(productId)!;
      const doc = withStock(product, product.stock - qty);
      await tx`update products set doc = ${tx.json(doc)}, updated_at = now() where id = ${productId}`;
    }

    return { order };
  });
}

/** Status/izoh o'zgarishi qoldiq bilan bir tranzaksiyada bajariladi. */
export async function updateOrderTx(
  id: string,
  patch: { status?: OrderStatus; note?: string },
): Promise<{ order: Order } | TxFailure> {
  const sql: Sql = await db();
  return sql.begin(async (tx) => {
    const [row] = await tx`select doc from orders where id = ${id} for update`;
    if (!row) return { error: "Buyurtma topilmadi", status: 404 };

    const current = mapOrder(row.doc as Order);
    const nextStatus = patch.status ? normalizeOrderStatus(patch.status) : current.status;
    const restock = nextStatus === "bekor" && current.status !== "bekor";
    const deduct = current.status === "bekor" && nextStatus !== "bekor";

    if (restock || deduct) {
      const quantities = quantitiesOf(current);
      const ids = [...quantities.keys()];
      const productRows = await tx`select id, doc from products where id = any(${ids}) for update`;

      if (deduct) {
        const available = new Map(productRows.map((entry) => [String(entry.id), entry.doc as Product]));
        for (const [productId, qty] of quantities) {
          const product = available.get(productId);
          if (!product) return { error: "Buyurtmadagi mahsulot katalogdan o'chirilgan", status: 409 };
          if (product.stock < qty) return { error: `${product.name} uchun qoldiq yetarli emas`, status: 409 };
        }
      }

      for (const entry of productRows) {
        const product = entry.doc as Product;
        const qty = quantities.get(product.id) ?? 0;
        if (!qty) continue;
        const doc = withStock(product, product.stock + (restock ? qty : -qty));
        await tx`update products set doc = ${tx.json(doc)}, updated_at = now() where id = ${product.id}`;
      }
    }

    const next: Order = {
      ...current,
      status: nextStatus,
      note: patch.note !== undefined ? patch.note : current.note,
    };
    await tx`update orders set doc = ${tx.json(next)} where id = ${id}`;
    return { order: next };
  });
}

export async function deleteOrderTx(id: string): Promise<{ deleted: string } | TxFailure> {
  const sql: Sql = await db();
  return sql.begin(async (tx) => {
    const [row] = await tx`select doc from orders where id = ${id} for update`;
    if (!row) return { error: "Buyurtma topilmadi", status: 404 };

    const order = mapOrder(row.doc as Order);
    if (order.status !== "bekor" && order.status !== "yakunlangan") {
      const quantities = quantitiesOf(order);
      const ids = [...quantities.keys()];
      const productRows = await tx`select id, doc from products where id = any(${ids}) for update`;
      for (const entry of productRows) {
        const product = entry.doc as Product;
        const qty = quantities.get(product.id) ?? 0;
        if (!qty) continue;
        const doc = withStock(product, product.stock + qty);
        await tx`update products set doc = ${tx.json(doc)}, updated_at = now() where id = ${product.id}`;
      }
    }

    await tx`delete from orders where id = ${id}`;
    return { deleted: order.id };
  });
}

export function nextOrderCode(orders: Order[]): string {
  const max = orders.reduce((acc, order) => {
    const parsed = Number(order.code.split("-").pop());
    return Number.isFinite(parsed) ? Math.max(acc, parsed) : acc;
  }, 1000);
  return `ORD-${new Date().getFullYear()}-${max + 1}`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[’'`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
