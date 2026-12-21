import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/auth-server";
import { store } from "@/lib/store";
import type { DailySales, StatsResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

const DAY_LABELS = ["Yak", "Dush", "Sesh", "Chor", "Pay", "Jum", "Shan"];

export async function GET() {
  if (!(await currentAdmin())) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  const [products, orders] = await Promise.all([store.products(), store.orders()]);

  const paid = orders.filter((o) => o.status === "tasdiqlangan" || o.status === "yetkazilmoqda" || o.status === "yakunlangan");
  const revenueTotal = paid.reduce((s, o) => s + o.total, 0);
  const todayKey = new Date().toDateString();
  const todayOrders = paid.filter((o) => new Date(o.createdAt).toDateString() === todayKey);
  const today = todayOrders.reduce((s, o) => s + o.total, 0);

  const families = Object.entries(
    products.reduce<Record<string, { key: string; name: string; count: number }>>((acc, p) => {
      acc[p.familyKey] ??= { key: p.familyKey, name: p.family, count: 0 };
      acc[p.familyKey].count += 1;
      return acc;
    }, {}),
  )
    .map(([, v]) => ({ ...v, share: products.length ? Math.round((v.count / products.length) * 1000) / 10 : 0 }))
    .sort((a, b) => b.count - a.count);

  const soldMap = new Map<string, { productId: string; name: string; ml: number; sold: number; revenue: number; image?: string }>();
  for (const order of paid) {
    for (const item of order.items) {
      const key = `${item.productId}::${item.ml}`;
      const entry = soldMap.get(key) ?? { productId: item.productId, name: item.name, ml: item.ml, sold: 0, revenue: 0, image: item.image };
      entry.sold += item.qty;
      entry.revenue += item.qty * item.price;
      soldMap.set(key, entry);
    }
  }
  const topSellers = [...soldMap.values()]
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return { ...item, stock: product?.stock ?? 0 };
    })
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 5);

  const statusCounts = orders.reduce<Record<string, number>>((acc, o) => {
    acc[o.status] = (acc[o.status] ?? 0) + 1;
    return acc;
  }, {});

  const now = new Date();
  const daily: DailySales[] = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
    const key = day.toDateString();
    const dayOrders = paid.filter((o) => new Date(o.createdAt).toDateString() === key);
    return {
      date: `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`,
      label: DAY_LABELS[day.getDay()],
      orders: dayOrders.length,
      revenue: dayOrders.reduce((s, o) => s + o.total, 0),
    };
  });

  const inventory = products.reduce(
    (acc, p) => {
      acc.costValue += p.cost * p.stock;
      acc.retailValue += p.price * p.stock;
      return acc;
    },
    { costValue: 0, retailValue: 0 },
  );

  const payload: StatsResponse = {
    products: {
      total: products.length,
      active: products.filter((p) => p.status === "faol").length,
      critical: products.filter((p) => p.stock < 10).length,
      totalStock: products.reduce((s, p) => s + p.stock, 0),
    },
    revenue: {
      today,
      total: revenueTotal,
      avgCheck: paid.length ? Math.round(revenueTotal / paid.length) : 0,
      orders: paid.length,
      todayOrders: todayOrders.length,
    },
    families,
    topSellers,
    lowStock: [...products].filter((p) => p.stock < 10).sort((a, b) => a.stock - b.stock).slice(0, 6),
    recentOrders: [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6),
    statusCounts,
    daily,
    inventory: {
      ...inventory,
      potentialProfit: inventory.retailValue - inventory.costValue,
    },
    canceled: statusCounts.bekor ?? 0,
  };

  return NextResponse.json(payload, { headers: { "Cache-Control": "no-store" } });
}
