import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { CSSProperties } from "react";
import { Analytics } from "@/components/Analytics";
import { shop } from "@/config/brand";
import "./globals.css";

const display = localFont({
  src: "./fonts/Fraunces-Variable.woff2",
  variable: "--font-display",
  weight: "100 900",
  style: "normal",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
  preload: true,
});

const sans = localFont({
  src: "./fonts/Manrope-Variable.woff2",
  variable: "--font-sans",
  weight: "200 800",
  style: "normal",
  display: "swap",
  fallback: ["Avenir Next", "Segoe UI", "system-ui", "sans-serif"],
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(shop.siteUrl),
  title: {
    default: shop.metaTitle,
    template: `%s — ${shop.name}`,
  },
  description: shop.metaDescription,
  applicationName: shop.name,
  authors: [{ name: shop.name }],
  creator: shop.name,
  keywords: [...shop.copy.keywords],
  openGraph: {
    type: "website",
    locale: "en_KE",
    siteName: shop.name,
    title: shop.metaTitle,
    description: shop.metaDescription,
    url: shop.siteUrl,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: `${shop.name} showroom` }],
  },
  twitter: {
    card: "summary_large_image",
    title: shop.metaTitle,
    description: shop.metaDescription,
    images: ["/og.jpg"],
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: shop.theme.bg,
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const themeVars = {
    "--color-bg": shop.theme.bg,
    "--color-surface": shop.theme.surface,
    "--color-ink": shop.theme.ink,
    "--color-ink-muted": shop.theme.muted,
    "--color-line": shop.theme.line,
    "--color-accent": shop.theme.accent,
    "--color-accent-deep": shop.theme.accentDeep,
    "--color-olive": shop.theme.olive,
    "--color-brass": shop.theme.brass,
    "--color-cream": shop.theme.cream,
    "--color-glass": shop.theme.glass,
  } as CSSProperties;

  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <body style={themeVars}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
