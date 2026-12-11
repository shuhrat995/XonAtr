import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/account";
import { db } from "@/lib/db";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });

  const digits = (user.phone ?? "").replace(/\D/g, "");
  const sql = await db();
  const rows = await sql`
    select doc from orders
    where doc->>'userId' = ${user.id}
       or (${digits} <> '' and regexp_replace(coalesce(doc->'customer'->>'phone', ''), '\\D', '', 'g') = ${digits})
    order by created_at desc
    limit 50
  `;

  const items = rows.map((row) => {
    const order = row.doc as Order;
    return {
      id: order.id,
      code: order.code,
      createdAt: order.createdAt,
      status: order.status,
      total: order.total,
      city: order.city,
      address: order.address,
      items: order.items.map((item) => ({ name: item.name, ml: item.ml, qty: item.qty, price: item.price, image: item.image })),
    };
  });

  return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store, private" } });
}
