import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@/components/Analytics";
import { shop } from "@/config/brand";
import { product } from "@/config/product";
import { isProductSite, productUrl } from "@/lib/site-mode";
import { themeStyle, productThemeStyle } from "@/config/theme-style";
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

// Product-site fonts: Syne (wide, gallery-poster display) and Instrument Serif (italic accents).
// Not preloaded: client shops never wait on them (they are only used on the product site).
const art = localFont({
  src: "./fonts/Syne-Variable.woff2",
  variable: "--font-art",
  weight: "400 800",
  style: "normal",
  display: "swap",
  fallback: ["Arial Black", "Helvetica Neue", "sans-serif"],
  preload: false,
});

const artSerif = localFont({
  src: [
    { path: "./fonts/InstrumentSerif-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/InstrumentSerif-Italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-art-serif",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
  preload: false,
});

const indexable = process.env.NEXT_PUBLIC_INDEXABLE === "1";

const productMetadata: Metadata = {
  metadataBase: new URL(productUrl),
  title: { default: product.metaTitle, template: `%s — ${product.name}` },
  description: product.metaDescription,
  applicationName: product.name,
  keywords: [...product.keywords],
  icons: { icon: "/images/rx-mark.png" },
  openGraph: {
    type: "website",
    locale: "en_KE",
    siteName: product.name,
    title: product.metaTitle,
    description: product.metaDescription,
    url: productUrl,
    images: [{ url: "/og-product.jpg", width: 1200, height: 630, alt: "RX Engine 3D storefronts" }],
  },
  twitter: {
    card: "summary_large_image",
    title: product.metaTitle,
    description: product.metaDescription,
    images: ["/og-product.jpg"],
  },
  robots: indexable ? { index: true, follow: true } : { index: false, follow: false, nocache: true },
};

const shopMetadata: Metadata = {
  icons: { icon: "/icon.svg" },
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

export const metadata: Metadata = isProductSite ? productMetadata : shopMetadata;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: isProductSite ? product.theme.paper : shop.theme.bg,
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const themeVars = isProductSite ? productThemeStyle() : themeStyle(shop.theme);

  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${art.variable} ${artSerif.variable}`} suppressHydrationWarning>
      <body style={themeVars}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
