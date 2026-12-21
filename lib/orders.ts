import type { OrderStatus } from "@/lib/types";

export const ORDER_STATUSES: OrderStatus[] = [
  "yangi",
  "tasdiqlangan",
  "yetkazilmoqda",
  "yakunlangan",
  "bekor",
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  yangi: "Yangi",
  tasdiqlangan: "Tasdiqlangan",
  yetkazilmoqda: "Yetkazilmoqda",
  yakunlangan: "Yakunlangan",
  bekor: "Bekor qilingan",
};

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  yangi: "bg-tertiary-fixed text-on-tertiary-fixed",
  tasdiqlangan: "bg-secondary-container text-on-secondary-container",
  yetkazilmoqda: "bg-primary-fixed text-on-primary-fixed",
  yakunlangan: "bg-surface-container-highest text-on-surface-variant",
  bekor: "bg-error-container text-on-error-container",
};

export const PAYMENT_OPTIONS = [
  "Kelishuv asosida (naqd / karta / o'tkazma)",
  "Yetkazib berishda naqd pul",
  "Kartaga o'tkazma",
] as const;

/** Eski DB holat nomlarini (`tolangan`, `yopilgan`) yangi standartga moslashtiradi. */
export function normalizeOrderStatus(value: unknown): OrderStatus {
  const raw = String(value ?? "").trim().toLowerCase();
  if (raw === "tolangan" || raw === "tasdiqlangan") return "tasdiqlangan";
  if (raw === "yetkazilmoqda") return "yetkazilmoqda";
  if (raw === "yopilgan" || raw === "yakunlangan") return "yakunlangan";
  if (raw === "bekor" || raw === "bekor_qilingan" || raw === "bekor qilingan") return "bekor";
  return "yangi";
}

export function isValidOrderStatus(value: unknown): value is OrderStatus {
  return ORDER_STATUSES.includes(String(value ?? "").trim().toLowerCase() as OrderStatus);
}

export function isRevenueStatus(status: unknown): boolean {
  const normalized = normalizeOrderStatus(status);
  return normalized === "tasdiqlangan" || normalized === "yetkazilmoqda" || normalized === "yakunlangan";
}
