"use client";

import { useSiteSettings } from "@/components/layout/SiteSettingsProvider";

export default function BrandLogo({
  className = "h-11",
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  const settings = useSiteSettings();
  const name = settings.storeName || "Aura Parfum";
  const tagline = settings.tagline || "";

  if (settings.logoUrl) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        alt={name}
        className={`${className} w-auto max-w-[190px] object-contain`}
        src={settings.logoUrl}
      />
    );
  }

  return (
    <span className="inline-flex flex-col leading-none select-none">
      <span
        className={`font-headline-sm text-[20px] sm:text-[22px] tracking-[0.14em] uppercase whitespace-nowrap ${
          inverted ? "text-[#FAF5EA]" : "text-on-surface"
        }`}
      >
        {name}
      </span>
      {tagline ? (
        <span
          className={`font-label-caps text-[8px] sm:text-[9px] tracking-[0.2em] uppercase mt-1 truncate max-w-[200px] ${
            inverted ? "text-[#E8CE9B]" : "text-tertiary"
          }`}
        >
          {tagline}
        </span>
      ) : null}
    </span>
  );
}
