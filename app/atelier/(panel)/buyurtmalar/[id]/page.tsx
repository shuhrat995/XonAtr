import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import OrderActions from "@/components/admin/OrderActions";
import { priceUzs } from "@/lib/format";
import { siteSettings } from "@/lib/site";
import { store } from "@/lib/store";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await siteSettings();
  return {
    title: `Buyurtma — ${settings.shopName}`,
    robots: { index: false, follow: false, nocache: true },
  };
}

const STATUS_LABEL: Record<string, string> = {
  yangi: "Yangi",
  tasdiqlangan: "Tasdiqlangan",
  yetkazilmoqda: "Yetkazilmoqda",
  yakunlangan: "Yakunlangan",
  bekor: "Bekor qilingan",
};

const STATUS_STYLE: Record<string, string> = {
  yangi: "bg-tertiary-fixed text-on-tertiary-fixed",
  tasdiqlangan: "bg-secondary-container text-on-secondary-container",
  yetkazilmoqda: "bg-primary-fixed text-on-primary-fixed",
  yakunlangan: "bg-surface-container-highest text-on-surface-variant",
  bekor: "bg-error-container text-on-error-container",
};

function fullDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("uz-UZ", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const orders = await store.orders();
  const order = orders.find((entry) => entry.id === id || entry.code === id);
  if (!order) notFound();

  const itemsTotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const pieces = order.items.reduce((sum, item) => sum + item.qty, 0);
  const sameCustomerOrders = orders.filter(
    (entry) => entry.id !== order.id && entry.customer.phone === order.customer.phone,
  );
  const paidByCustomer = sameCustomerOrders.reduce((sum, entry) => sum + entry.total, 0) + order.total;
  const digits = order.customer.phone.replace(/\D/g, "");

  return (
    <AdminShell active="orders">
      <div className="mt-space-md mb-space-lg flex flex-col gap-space-sm">
        <Link
          href="/atelier/buyurtmalar"
          className="inline-flex items-center gap-1 font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors w-fit"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          Buyurtmalar ro&apos;yxati
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-space-sm">
          <div>
            <span className="font-label-caps text-label-caps uppercase text-tertiary">Buyurtma kartasi</span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">{order.code}</h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              {fullDate(order.createdAt)} · {pieces} dona · {order.items.length} pozitsiya
            </p>
          </div>
          <span className={`px-space-md py-1.5 rounded font-label-md text-label-md ${STATUS_STYLE[order.status] ?? "bg-surface-container"}`}>
            {STATUS_LABEL[order.status] ?? order.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-space-md items-start">
        <div className="space-y-space-md">
          <section className="bg-surface-container-lowest rounded shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-space-lg">
            <h2 className="font-title-editorial text-title-editorial text-on-surface mb-space-sm">Mahsulotlar</h2>
            <div className="space-y-space-sm">
              {order.items.map((item) => (
                <div
                  key={`${item.productId}-${item.ml}`}
                  className="flex items-center gap-space-sm p-space-sm bg-surface-container-low rounded"
                >
                  <div className="w-14 h-16 bg-surface-container-lowest rounded flex items-center justify-center overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="w-full h-full object-contain" alt={item.name} src={item.image} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/atelier/katalog?q=${encodeURIComponent(item.name)}`}
                      className="font-title-editorial text-title-editorial text-on-surface truncate hover:text-primary transition-colors block"
                    >
                      {item.name}
                    </Link>
                    <p className="font-label-sm text-label-sm text-outline">
                      {item.ml} ml × {item.qty} · birlik narxi {priceUzs(item.price)}
                    </p>
                  </div>
                  <span className="font-label-md text-label-md text-on-surface whitespace-nowrap">
                    {priceUzs(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-space-md border-t border-outline-variant/40 pt-space-sm space-y-1">
              <div className="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant">
                <span>Mahsulotlar summasi</span>
                <span>{priceUzs(itemsTotal)}</span>
              </div>
              {itemsTotal !== order.total ? (
                <div className="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant">
                  <span>Farq (yetkazish / chegirma)</span>
                  <span>{priceUzs(order.total - itemsTotal)}</span>
                </div>
              ) : null}
              <div className="flex items-center justify-between pt-1">
                <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">Jami</span>
                <span className="font-headline-sm text-headline-sm text-on-surface">{priceUzs(order.total)}</span>
              </div>
            </div>
          </section>

          <section className="bg-surface-container-lowest rounded shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-space-lg">
            <h2 className="font-title-editorial text-title-editorial text-on-surface mb-space-sm">Mijoz</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm font-body-sm text-body-sm">
              <div>
                <dt className="font-label-sm text-label-sm text-outline uppercase">Ism</dt>
                <dd className="text-on-surface">{order.customer.name}</dd>
              </div>
              <div>
                <dt className="font-label-sm text-label-sm text-outline uppercase">Telefon</dt>
                <dd className="flex flex-wrap items-center gap-2">
                  <a className="text-on-surface hover:text-primary transition-colors" href={`tel:${digits}`}>
                    {order.customer.phone}
                  </a>
                  {digits ? (
                    <>
                      <a
                        className="font-label-sm text-label-sm text-secondary underline"
                        href={`https://t.me/+${digits}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Telegram
                      </a>
                      <a
                        className="font-label-sm text-label-sm text-secondary underline"
                        href={`https://wa.me/${digits}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        WhatsApp
                      </a>
                    </>
                  ) : null}
                </dd>
              </div>
              <div>
                <dt className="font-label-sm text-label-sm text-outline uppercase">Viloyat / shahar</dt>
                <dd className="text-on-surface">{order.city}</dd>
              </div>
              <div>
                <dt className="font-label-sm text-label-sm text-outline uppercase">Manzil</dt>
                <dd className="text-on-surface">{order.address}</dd>
              </div>
              <div>
                <dt className="font-label-sm text-label-sm text-outline uppercase">To&apos;lov</dt>
                <dd className="text-on-surface">{order.payment}</dd>
              </div>
              <div>
                <dt className="font-label-sm text-label-sm text-outline uppercase">Manba</dt>
                <dd className="text-on-surface">{order.source ?? "Sayt"}</dd>
              </div>
              <div>
                <dt className="font-label-sm text-label-sm text-outline uppercase">Hisob</dt>
                <dd className="text-on-surface">{order.userId ? "Hisobli mijoz" : "Mehmon (hisobsiz)"}</dd>
              </div>
              <div>
                <dt className="font-label-sm text-label-sm text-outline uppercase">Shu telefon bo&apos;yicha</dt>
                <dd className="text-on-surface">
                  {sameCustomerOrders.length + 1} buyurtma · {priceUzs(paidByCustomer)}
                </dd>
              </div>
            </dl>
            <div className="mt-space-md border-t border-outline-variant/40 pt-space-sm">
              <p className="font-label-sm text-label-sm text-outline uppercase mb-1">Mijoz izohi</p>
              <p className="font-body-sm text-body-sm text-on-surface whitespace-pre-line">
                {order.note ? order.note : "Izoh yo'q"}
              </p>
            </div>
            <p className="mt-space-sm font-label-sm text-label-sm text-outline">
              Buyurtma ID: <span className="text-on-surface-variant">{order.id}</span>
            </p>
          </section>
        </div>

        <aside className="bg-surface-container-lowest rounded shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-space-lg space-y-space-sm">
          <h2 className="font-title-editorial text-title-editorial text-on-surface">Boshqarish</h2>
          <OrderActions id={order.id} code={order.code} status={order.status} note={order.note ?? ""} />
        </aside>
      </div>
    </AdminShell>
  );
}
