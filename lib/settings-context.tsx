"use client";

import { createContext, useContext } from "react";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import type { SiteSettings } from "@/lib/types";

type SiteContextValue = {
  settings: SiteSettings;
  demoMode: boolean;
};

const SiteContext = createContext<SiteContextValue>({
  settings: DEFAULT_SETTINGS,
  demoMode: false,
});

export function SettingsProvider({
  settings,
  demoMode,
  children,
}: {
  settings: SiteSettings;
  demoMode: boolean;
  children: React.ReactNode;
}) {
  return <SiteContext.Provider value={{ settings, demoMode }}>{children}</SiteContext.Provider>;
}

export function useSiteSettings() {
  return useContext(SiteContext);
}
