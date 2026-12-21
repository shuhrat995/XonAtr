"use client";

import { createContext, useContext, useState } from "react";
import { DEFAULT_SETTINGS } from "@/lib/settings-schema";
import type { SiteSettings } from "@/lib/types";

type SiteSettingsContextValue = {
  settings: SiteSettings;
  setSettings: (next: SiteSettings) => void;
};

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  setSettings: () => undefined,
});

export function SiteSettingsProvider({
  initialSettings,
  children,
}: {
  initialSettings: SiteSettings;
  children: React.ReactNode;
}) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);

  return (
    <SiteSettingsContext.Provider value={{ settings, setSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings(): SiteSettings {
  return useContext(SiteSettingsContext).settings;
}

export function useUpdateSiteSettings() {
  return useContext(SiteSettingsContext).setSettings;
}
