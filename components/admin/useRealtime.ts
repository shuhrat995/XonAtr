"use client";

import { useEffect } from "react";

type Handler = () => void;

const handlers = new Set<Handler>();
let source: EventSource | null = null;

function ensureSource() {
  if (source || typeof window === "undefined" || typeof EventSource === "undefined") return;
  const eventSource = new EventSource("/api/realtime");
  eventSource.addEventListener("change", () => {
    for (const handler of handlers) handler();
  });
  // Ulanish uzilsa brauzer EventSource'ni o'zi qayta tiklaydi.
  source = eventSource;
}

/**
 * Admin panel uchun real vaqt obunasi: Postgres NOTIFY → SSE → `onChange`.
 * Bitta brauzer tabida faqat bitta SSE ulanish ochiladi (bir nechta komponent
 * bir vaqtda obuna bo'lsa ham), shuning uchun DB ulanishlari behuda sarflanmaydi.
 */
export function useRealtime(onChange: () => void) {
  useEffect(() => {
    handlers.add(onChange);
    ensureSource();
    return () => {
      handlers.delete(onChange);
      if (handlers.size === 0 && source) {
        source.close();
        source = null;
      }
    };
  }, [onChange]);
}
