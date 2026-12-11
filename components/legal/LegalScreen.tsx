import Link from "next/link";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import { LEGAL_DOCUMENTS, type LegalDocument } from "@/lib/legal";
import type { SiteSettings } from "@/lib/types";

export default function LegalScreen({ doc, settings }: { doc: LegalDocument; settings: SiteSettings }) {
  const telHref = `tel:${settings.phone.replace(/[^\d+]/g, "")}`;

  return (
    <>
      <SiteHeader />
      <main className="w-full pt-20 bg-surface min-h-screen">
        <section className="max-w-6xl mx-auto px-margin md:px-margin-desktop py-space-lg lg:py-space-xl">
          <nav className="flex flex-wrap items-center gap-2 font-label-sm text-label-sm text-on-surface-variant">
            <Link className="hover:text-primary transition-colors" href="/">
              Bosh sahifa
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-on-surface">{doc.label}</span>
          </nav>

          <header className="mt-space-md border-b border-outline-variant/30 pb-space-md">
            <span className="font-label-caps text-label-caps uppercase tracking-widest text-primary">Huquqiy hujjat</span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface font-normal">{doc.title}</h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl mt-space-xs">{doc.intro}</p>
            <p className="font-label-sm text-label-sm text-outline mt-space-sm">So&apos;nggi yangilanish: {doc.updated}</p>
          </header>

          <div className="mt-space-lg grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_260px] gap-gutter-desktop items-start">
            <div className="space-y-space-md">
              {doc.sections.map((section, index) => (
                <section key={section.title} className="bg-surface-container-lowest rounded-lg p-space-lg shadow-sm">
                  <h2 className="font-title-editorial text-title-editorial text-on-surface">
                    {index + 1}. {section.title}
                  </h2>
                  <div className="mt-space-sm space-y-space-sm">
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph} className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                        {paragraph}
                      </p>
                    ))}
                    {section.bullets ? (
                      <ul className="list-disc pl-5 space-y-1 font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                        {section.bullets.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </section>
              ))}
            </div>

            <aside className="space-y-space-md lg:sticky lg:top-24">
              <div className="bg-surface-container-low rounded-lg p-space-md">
                <h2 className="font-label-caps text-label-caps uppercase tracking-widest text-primary">Hujjatlar</h2>
                <nav className="mt-space-sm space-y-2">
                  {Object.values(LEGAL_DOCUMENTS).map((item) => {
                    const active = item.slug === doc.slug;
                    return (
                      <Link
                        key={item.slug}
                        className={`block font-label-md text-label-md transition-colors ${
                          active ? "text-primary font-medium" : "text-on-surface-variant hover:text-primary"
                        }`}
                        href={`/${item.slug}`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="bg-surface-container-low rounded-lg p-space-md">
                <h2 className="font-label-caps text-label-caps uppercase tracking-widest text-primary">Aloqa</h2>
                <address className="mt-space-sm space-y-2 not-italic font-body-sm text-body-sm text-on-surface-variant">
                  <p>{settings.address}</p>
                  <a className="block hover:text-primary transition-colors" href={telHref}>
                    {settings.phone}
                  </a>
                  <a className="block hover:text-primary transition-colors" href={`mailto:${settings.email}`}>
                    {settings.email}
                  </a>
                  <p>{settings.hours}</p>
                </address>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
