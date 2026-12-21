import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/auth-server";
import { publishRealtime } from "@/lib/realtime";
import { demoReadOnly, forbidden, isReadOnlyDemo, isSameOrigin } from "@/lib/security";
import { deleteOrderTx, store, updateOrderTx } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

const STATUSES: OrderStatus[] = ["yangi", "tasdiqlangan", "yetkazilmoqda", "yakunlangan", "bekor"];

async function resolveOrderId(idOrCode: string) {
  const orders = await store.orders();
  const order = orders.find((entry) => entry.id === idOrCode || entry.code === idOrCode);
  return order?.id ?? null;
}

export async function GET(_request: Request, ctx: Ctx) {
  if (!(await currentAdmin())) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  const { id } = await ctx.params;
  const order = (await store.orders()).find((o) => o.id === id || o.code === id);
  if (!order) return NextResponse.json({ error: "Buyurtma topilmadi" }, { status: 404 });
  return NextResponse.json(order, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: Request, ctx: Ctx) {
  if (!isSameOrigin(request)) return forbidden();
  if (isReadOnlyDemo()) return demoReadOnly();
  if (!(await currentAdmin())) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Ma'lumot yuborilmadi" }, { status: 400 });

  const orderId = await resolveOrderId(id);
  if (!orderId) return NextResponse.json({ error: "Buyurtma topilmadi" }, { status: 404 });

  const status = body.status ? String(body.status) : undefined;
  if (status !== undefined && !STATUSES.includes(status as OrderStatus)) {
    return NextResponse.json({ error: "Status noto'g'ri" }, { status: 400 });
  }

  const result = await updateOrderTx(orderId, {
    status: status as OrderStatus | undefined,
    note: body.note !== undefined ? String(body.note).trim().slice(0, 500) : undefined,
  });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });

  await publishRealtime("atelier_orders");
  await publishRealtime("atelier_products");
  return NextResponse.json(result.order, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(request: Request, ctx: Ctx) {
  if (!isSameOrigin(request)) return forbidden();
  if (isReadOnlyDemo()) return demoReadOnly();
  if (!(await currentAdmin())) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  const { id } = await ctx.params;

  const orderId = await resolveOrderId(id);
  if (!orderId) return NextResponse.json({ error: "Buyurtma topilmadi" }, { status: 404 });

  // Yetkazilgan (yakunlangan) buyurtma o'chirilganda tovar omborga qaytmaydi: u allaqachon mijozda.
  const result = await deleteOrderTx(orderId);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });

  await publishRealtime("atelier_orders");
  await publishRealtime("atelier_products");
  return NextResponse.json({ ok: true, deleted: result.deleted }, { headers: { "Cache-Control": "no-store" } });
}
