import { currentAdmin } from "@/lib/auth-server";
import { shortDate } from "@/lib/format";
import { store } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  yangi: "Yangi",
  tasdiqlangan: "Tasdiqlangan",
  yetkazilmoqda: "Yetkazilmoqda",
  yakunlangan: "Yakunlangan",
  bekor: "Bekor qilingan",
};

const STATUSES: OrderStatus[] = ["yangi", "tasdiqlangan", "yetkazilmoqda", "yakunlangan", "bekor"];

function cell(value: unknown) {
  let text = String(value ?? "");
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  if (!(await currentAdmin())) {
    return new Response("Avtorizatsiya talab qilinadi", { status: 401 });
  }

  const url = new URL(request.url);
  const status = url.searchParams.get("status") ?? "all";
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();

  let orders = (await store.orders()).filter((order) => {
    if (status !== "all" && !STATUSES.includes(status as OrderStatus)) return false;
    if (status !== "all" && order.status !== status) return false;
    if (q) {
      const hay = `${order.code} ${order.customer.name} ${order.customer.phone} ${order.city} ${order.address} ${order.items.map((item) => item.name).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  orders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const rows: unknown[][] = [
    ["Kod", "Sana", "Xaridor", "Telefon", "Viloyat / shahar", "Manzil", "Mahsulotlar", "Jami (UZS)", "To'lov", "Holat", "Manba", "Izoh"],
    ...orders.map((order) => [
      order.code,
      shortDate(order.createdAt),
      order.customer.name,
      order.customer.phone,
      order.city,
      order.address,
      order.items.map((item) => `${item.name} (${item.ml}ml × ${item.qty})`).join("; "),
      order.total,
      order.payment,
      STATUS_LABEL[order.status] ?? order.status,
      order.source ?? "Sayt",
      order.note,
    ]),
  ];

  const csv = "\ufeff" + rows.map((row) => row.map(cell).join(",")).join("\r\n");
  const stamp = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="atelier-buyurtmalar-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
