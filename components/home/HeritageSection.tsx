"use client";

import { useSiteSettings } from "@/lib/settings-context";

// Brend matnlari admin panel sozlamalaridan olinadi.
export default function HeritageSection() {
  const { settings } = useSiteSettings();
  return (
    <section className="w-full bg-surface-container-low py-space-xl">
                  <div className="max-w-7xl mx-auto px-margin md:px-margin-desktop">
                    <div className="bg-surface-container-lowest p-space-lg md:p-space-xl rounded-sm shadow-sm grid grid-cols-1 lg:grid-cols-3 gap-gutter-desktop items-center">
                      <div className="flex items-start gap-space-md">
                        <div className="w-12 h-12 rounded-sm bg-secondary-container flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-primary text-[24px]">science</span>
                        </div>
                        <div>
                          <h4 className="font-headline-sm text-headline-sm text-on-surface mb-1">Mazeratsiya Davri</h4>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">Har bir partiya sifat nazoratidan o&apos;tadi va ehtiyotkorlik bilan saqlanadi.</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-space-md">
                        <div className="w-12 h-12 rounded-sm bg-secondary-container flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-primary text-[24px]">local_shipping</span>
                        </div>
                        <div>
                          <h4 className="font-headline-sm text-headline-sm text-on-surface mb-1">Xavfsiz Yetkazish</h4>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">Buyurtmalar do&apos;kon egasi tomonidan shaxsan yoki taksi orqali yetkaziladi. {settings.regions.length} ta viloyat bo&apos;ylab 24 soat ichida, harorat nazorati bilan.</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-space-md">
                        <div className="w-12 h-12 rounded-sm bg-secondary-container flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-primary text-[24px]">verified</span>
                        </div>
                        <div>
                          <h4 className="font-headline-sm text-headline-sm text-on-surface mb-1">Asillik Sertifikati</h4>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">Har bir flakon sifat nazoratidan o&apos;tgan holda muhrlanadi va xaridorga yetkaziladi.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
  );
}
