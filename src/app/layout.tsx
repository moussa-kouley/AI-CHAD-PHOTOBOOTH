import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { RegisterServiceWorker } from "@/components/register-sw";
import { BRAND } from "@/lib/brand";
import "./globals.css";

export const preferredRegion = ["dub1", "lhr1", "cdg1"];
export const runtime = "nodejs";

const display = localFont({
  src: "./fonts/instrument-serif-latin-400-normal.woff2",
  variable: "--font-display",
  weight: "400",
  style: "normal",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  fallback: ["Iowan Old Style", "Palatino Linotype", "Palatino", "Georgia", "serif"],
  preload: true,
});

const sans = localFont({
  src: "./fonts/outfit-latin-wght-normal.woff2",
  variable: "--font-sans",
  weight: "100 900",
  style: "normal",
  display: "swap",
  adjustFontFallback: "Arial",
  fallback: ["Avenir Next", "Segoe UI", "ui-sans-serif", "system-ui", "sans-serif"],
  preload: true,
});

function siteUrl() {
  try {
    return new URL(process.env.APP_URL || "http://localhost:3000");
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: BRAND.name,
  description: BRAND.description,
  applicationName: BRAND.name,
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: BRAND.crestRaster, type: "image/png", sizes: "128x128" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/brand/favicon-64.png", type: "image/png", sizes: "64x64" },
    ],
    apple: [{ url: BRAND.crestRaster, sizes: "128x128" }],
  },
  openGraph: {
    title: BRAND.name,
    description: BRAND.description,
    locale: "fr_TD",
    type: "website",
    siteName: BRAND.name,
    images: [{ url: BRAND.crestRaster, width: 128, height: 128, alt: BRAND.name }],
  },
  twitter: {
    card: "summary",
    title: BRAND.name,
    description: BRAND.description,
    images: [BRAND.crestRaster],
  },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: BRAND.name },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0b0907",
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={`${display.variable} ${sans.variable} antialiased`} suppressHydrationWarning>
        {/* CSS-only atmosphere — no global image download on every route */}
        <div className="app-backdrop" aria-hidden="true" />
        <RegisterServiceWorker />
        <div className="app-stage">{children}</div>
      </body>
    </html>
  );
}
