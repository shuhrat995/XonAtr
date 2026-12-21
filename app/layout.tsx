import type { Metadata, Viewport } from "next";
import "./globals.css";
import AuthPrompt from "@/components/auth/AuthPrompt";
import { CartProvider } from "@/lib/cart";
import { isDemoMode, hexToRgbChannels, siteTitle } from "@/lib/settings";
import { SettingsProvider } from "@/lib/settings-context";
import { SITE_URL, absoluteUrl, jsonLd, siteSettings } from "@/lib/site";

// Sozlamalar va katalog bazadan har so'rovda olinadi (admin o'zgartirishi darhol ko'rinadi).
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await siteSettings();
  const title = siteTitle(settings);
  const image = absoluteUrl(settings.logoUrl);

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: "%s",
    },
    description: settings.description,
    applicationName: settings.shopName,
    keywords: [
      settings.shopName,
      settings.tagline,
      "atir",
      "parfyum",
      "mualliflik atirlar",
      "oud atir",
      "ekstrakt atir",
      "parfyumeriya",
    ].filter(Boolean),
    authors: [{ name: settings.shopName, url: SITE_URL }],
    creator: settings.shopName,
    publisher: settings.shopName,
    alternates: { canonical: "/" },
    icons: {
      icon: [{ url: settings.faviconUrl }],
      apple: [{ url: settings.logoUrl }],
    },
    openGraph: {
      type: "website",
      locale: "uz_UZ",
      url: "/",
      siteName: settings.shopName,
      title,
      description: settings.description,
      images: [{ url: image, alt: settings.shopName }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: settings.description,
      images: [image],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
    formatDetection: { telephone: true, address: true, email: true },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const settings = await siteSettings();
  return {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    themeColor: settings.colors.primary,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await siteSettings();
  const demoMode = isDemoMode();

  const themeStyle = {
    "--color-primary": settings.colors.primary,
    "--color-primary-rgb": hexToRgbChannels(settings.colors.primary),
    "--color-secondary": settings.colors.secondary,
    "--color-secondary-rgb": hexToRgbChannels(settings.colors.secondary),
    "--color-tertiary": settings.colors.tertiary,
    "--color-tertiary-rgb": hexToRgbChannels(settings.colors.tertiary),
  } as React.CSSProperties;

  const sameAs = [settings.telegram, settings.instagram]
    .map((value) => value.trim())
    .filter((value) => /^https?:\/\//i.test(value));

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.shopName,
    url: SITE_URL,
    logo: absoluteUrl(settings.logoUrl),
    description: settings.description,
    telephone: settings.phone,
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressCountry: "UZ",
    },
    ...(sameAs.length ? { sameAs } : {}),
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.shopName,
    url: SITE_URL,
    inLanguage: "uz",
    publisher: { "@type": "Organization", name: settings.shopName, url: SITE_URL },
  };

  return (
    <html lang="uz" className="scroll-smooth" style={themeStyle}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..700;1,400..700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(websiteJsonLd) }}
        />
      </head>
      <body className="bg-surface font-body-md text-on-surface antialiased">
        <SettingsProvider settings={settings} demoMode={demoMode}>
          <CartProvider>
            {children}
            <AuthPrompt />
          </CartProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
