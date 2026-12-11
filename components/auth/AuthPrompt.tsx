"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthDialog from "@/components/auth/AuthDialog";

const SKIP_PREFIXES = ["/kirish", "/royxatdan-otish", "/atelier", "/api"];

/**
 * Mehmon foydalanuvchiga kirish oynasini ko'rsatadi. Kirish/ro'yxatdan o'tish
 * majburiy: oynani yopish yoki "keyinroq" qilish imkoni yo'q.
 */
export default function AuthPrompt() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (SKIP_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return;

    let cancelled = false;
    fetch("/api/auth/account/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: unknown } | null) => {
        if (!cancelled && data && !data.user) setOpen(true);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  if (!open) return null;

  return (
    <AuthDialog
      onAuthenticated={() => {
        setOpen(false);
        router.refresh();
      }}
    />
  );
}
