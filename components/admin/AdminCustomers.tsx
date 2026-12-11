"use client";

import { useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { useRealtime } from "@/components/admin/useRealtime";
import { priceUzs, shortDate, timeAgo } from "@/lib/format";
import type { CustomerProfileRecord } from "@/lib/types";

type ProfilesResponse = { items: CustomerProfileRecord[]; total: number };

export default function AdminCustomers() {
  const [data, setData] = useState<ProfilesResponse | null>(null);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(() => {
    fetch("/api/profiles", { cache: "no-store" })
      .then(async (r) => {
        if (r.status === 401) {
          window.location.href = "/atelier/login";
          throw new Error("Sessiya tugagan");
        }
        if (!r.ok) throw new Error("Mijozlar yuklanmadi");
        return r.json() as Promise<ProfilesResponse>;
      })
      .then(setData)
      .catch((err) => setMessage(err instanceof Error ? err.message : "Mijozlar yuklanmadi"));
  }, []);

  useRealtime(load);

  useEffect(() => {
    load();
    // Zaxira polling: real vaqt ulanishi uzilsa ham yangilanadi.
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, 60_000);
    return () => clearInterval(timer);
  }, [load]);

  const items = (data?.items ?? []).filter((profile) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${profile.name} ${profile.phone} ${profile.district} ${profile.street} ${profile.note}`.toLowerCase().includes(q);
  });

  return (
    <AdminShell
      active="customers"
      query={query}
      onQuery={setQuery}
      action={
        <button
          type="button"
          className="hidden sm:flex items-center gap-1.5 px-space-md py-1.5 rounded bg-surface-container hover:bg-secondary-container transition-colors font-label-md text-label-md"
          onClick={load}
        >
          <span className="material-symbols-outlined text-base">refresh</span>
          Yangilash
        </button>
      }
    >
      <div className="mt-space-md mb-space-lg">
        <span className="font-label-caps text-label-caps uppercase text-tertiary">Mijozlar Bazasi</span>
        <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">Mijozlar</h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          {data ? `${data.total} mijoz · profil va buyurtma ma'lumotlari` : "Yuklanmoqda…"}
        </p>
      </div>

      {message ? <p className="mb-space-md font-body-sm text-body-sm text-tertiary">{message}</p> : null}

      <div className="bg-surface-container-lowest rounded shadow-[0_2px_12px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-surface-container-low font-label-caps text-label-caps uppercase text-outline">
              <tr>
                <th className="px-space-lg py-space-sm">Mijoz</th>
                <th className="px-space-md py-space-sm">Manzil</th>
                <th className="px-space-md py-space-sm whitespace-nowrap">Buyurtma</th>
                <th className="px-space-md py-space-sm whitespace-nowrap">Summa</th>
                <th className="px-space-md py-space-sm">Manba</th>
                <th className="px-space-lg py-space-sm whitespace-nowrap">Oxirgi faollik</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
              {items.map((profile) => (
                <tr key={profile.id} className="hover:bg-surface-container-low/60 transition-colors">
                  <td className="px-space-lg py-space-sm">
                    <p className="font-medium text-on-surface">{profile.name || "Ism kiritilmagan"}</p>
                    <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary" href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}>
                      {profile.phone}
                    </a>
                  </td>
                  <td className="px-space-md py-space-sm">
                    <p>{profile.district || "—"}</p>
                    <p className="font-label-sm text-label-sm text-outline">{profile.street || "Aniq manzil kiritilmagan"}</p>
                    {profile.note ? (
                      <p className="font-label-sm text-label-sm text-tertiary mt-0.5">Izoh: {profile.note}</p>
                    ) : null}
                  </td>
                  <td className="px-space-md py-space-sm whitespace-nowrap">{profile.orders} ta</td>
                  <td className="px-space-md py-space-sm whitespace-nowrap">{priceUzs(profile.totalSpent)}</td>
                  <td className="px-space-md py-space-sm">
                    <span className="bg-surface-container px-2 py-0.5 rounded font-label-sm text-label-sm">{profile.source || "Sayt"}</span>
                  </td>
                  <td className="px-space-lg py-space-sm whitespace-nowrap">
                    <p>{shortDate(profile.updatedAt)}</p>
                    <p className="font-label-sm text-label-sm text-outline">{timeAgo(profile.updatedAt)}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data && items.length === 0 ? (
          <p className="p-space-lg font-body-sm text-body-sm text-on-surface-variant">Hozircha mijoz ma&apos;lumotlari yo&apos;q.</p>
        ) : null}
      </div>
    </AdminShell>
  );
}
