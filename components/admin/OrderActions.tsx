"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSiteSettings } from "@/lib/settings-context";

const STATUS_LABEL: Record<string, string> = {
  yangi: "Yangi",
  tasdiqlangan: "Tasdiqlangan",
  yetkazilmoqda: "Yetkazilmoqda",
  yakunlangan: "Yakunlangan",
  bekor: "Bekor qilingan",
};

export default function OrderActions({
  id,
  code,
  status,
  note,
}: {
  id: string;
  code: string;
  status: string;
  note: string;
}) {
  const router = useRouter();
  const { demoMode } = useSiteSettings();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [noteDraft, setNoteDraft] = useState(note);

  async function patch(payload: { status?: string; note?: string }, successText: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Yangilanmadi");
      setMessage(successText);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xatolik");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`${code} buyurtmasini o'chirishni tasdiqlaysizmi? Qoldiq katalogga qaytariladi.`)) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "O'chirilmadi");
      router.push("/atelier/buyurtmalar");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xatolik");
      setBusy(false);
    }
  }

  return (
    <div className="space-y-space-sm print:hidden">
      <label className="block font-label-sm text-label-sm text-on-surface">
        Status
        <select
          className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none"
          value={status}
          disabled={busy || demoMode}
          onChange={(e) => patch({ status: e.target.value }, `${code}: ${STATUS_LABEL[e.target.value] ?? e.target.value} holatiga o'tkazildi`)}
        >
          {Object.entries(STATUS_LABEL).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label className="block font-label-sm text-label-sm text-on-surface">
        Ichki izoh
        <textarea
          className="mt-1 w-full bg-surface-container-low px-space-md py-2 rounded font-body-md focus:outline-none resize-none"
          rows={3}
          value={noteDraft}
          onChange={(e) => setNoteDraft(e.target.value)}
          placeholder="Mijoz izohi yoki ichki eslatma…"
        />
      </label>
      <div className="flex items-center justify-between gap-2">
        <button
          className="px-space-md py-1.5 rounded bg-surface-container hover:bg-secondary-container font-label-sm text-label-sm transition-colors disabled:opacity-50"
          disabled={busy || demoMode || noteDraft === note}
          onClick={() => patch({ note: noteDraft }, `${code}: izoh saqlandi`)}
          type="button"
        >
          Izohni saqlash
        </button>
        <button
          className="px-space-md py-1.5 rounded bg-surface-container hover:bg-surface-container-high font-label-sm text-label-sm transition-colors"
          onClick={() => window.print()}
          type="button"
        >
          Chop etish
        </button>
      </div>

      <button
        className="w-full border border-error/40 text-error hover:bg-error-container/40 rounded py-2.5 font-label-md text-label-md transition-colors disabled:opacity-60"
        disabled={busy || demoMode}
        onClick={remove}
        type="button"
      >
        Buyurtmani o&apos;chirish (qoldiq qaytariladi)
      </button>

      {message ? <p className="font-body-sm text-body-sm text-tertiary">{message}</p> : null}
      {error ? <p className="font-body-sm text-body-sm text-error">{error}</p> : null}
    </div>
  );
}
